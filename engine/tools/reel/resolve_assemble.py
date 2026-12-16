# Build (or update) the DaVinci Resolve project of a reel from clips/manifest.json.
# Runs INSIDE Resolve's scripting env. The DaVinci MCP `run_script` sandbox has no file access, so:
#     M = <contents of clips/manifest.json>   (paste the JSON as a Python dict literal; true/false/null -> fix below)
#     MODE = "build"                           (or "update")
#     <this file's text>
# tools/reel/resolve-payload.mjs prints exactly that, ready to pass as the run_script `script`.
#
# MODE "build":  saves the open project, creates project "<EP> v1" (or "<EP> v2"... if taken), bins, a 1080x1920@30
#                timeline with the house tracks, places every clip, SFX, VO and markers, saves.
# MODE "update": in the open "<EP> vN" project, swaps any clip whose manifest version is newer than the one on the
#                timeline (same track, same record frame), re-places the SFX tracks A2/A3, saves.
# Sets `result` (dict) for the MCP to return.
import re

MODE = globals().get("MODE", "build")
pm = resolve.GetProjectManager()
bname = lambda f: f.replace("\\", "/").split("/")[-1]
base = lambda f: re.sub(r"-v\d+$", "", bname(f).rsplit(".", 1)[0])
norm = lambda f: (f or "").replace("\\", "/").lower()

def get_bins(pool):
    root = pool.GetRootFolder()
    have = {f.GetName(): f for f in root.GetSubFolderList()}
    for b in M["bins"]:
        if b not in have:
            have[b] = pool.AddSubFolder(root, b)
    return root, have

def import_into(pool, bins, binname, f, cache):
    if f in cache:
        return cache[f]
    pool.SetCurrentFolder(bins[binname])
    for c in bins[binname].GetClipList():  # reuse an already imported file
        if norm(c.GetClipProperty("File Path")) == norm(f):
            cache[f] = c
            return c
    r = pool.ImportMedia([f])
    if not r:
        raise Exception("import failed: " + f)
    cache[f] = r[0]
    return r[0]

def place_video(pool, T0, it, mpi):
    r = pool.AppendToTimeline([{"mediaPoolItem": mpi, "startFrame": it["srcIn"], "endFrame": it["srcIn"] + it["len"], "trackIndex": it["track"], "recordFrame": T0 + it["record"], "mediaType": 1}])
    if not r:
        raise Exception("place failed: %s @%d" % (bname(it["file"]), it["record"]))
    ti = r[0]
    if it.get("composite") == "screen":
        ti.SetProperty("CompositeMode", getattr(resolve, "COMPOSITE_SCREEN", 4))
    if it.get("zoom"):
        ti.SetProperty("ZoomX", it["zoom"]); ti.SetProperty("ZoomY", it["zoom"])
    return ti

def place_audio(pool, T0, it, mpi):
    d = {"mediaPoolItem": mpi, "trackIndex": it["track"], "recordFrame": T0 + it["record"], "mediaType": 2}
    if it.get("len"):
        d["startFrame"] = 0; d["endFrame"] = it["len"]
    r = pool.AppendToTimeline([d])
    if not r:
        raise Exception("place failed: %s @%d" % (bname(it["file"]), it["record"]))
    if it.get("db"):
        r[0].SetProperty("AudioVolume", float(it["db"]))
    return r[0]

log = []
LOGF = globals().get("LOGFILE")
def step(msg):
    if LOGF:
        with open(LOGF, "a", encoding="utf-8") as fh:
            fh.write(msg + "\n")
if MODE == "build":
    pm.SaveProject()
    name = M["project"]
    n = 1
    cur = pm.GetCurrentProject()
    # reuse the open project when it already has the right name and no timeline yet
    p = cur if cur and cur.GetName() == name and cur.GetTimelineCount() == 0 else pm.CreateProject(name)
    while not p:
        n += 1
        name = re.sub(r" v\d+$", " v%d" % n, M["project"])
        p = pm.CreateProject(name)
    for k, v in [("timelineFrameRate", "30"), ("timelinePlaybackFrameRate", "30"), ("timelineResolutionWidth", "1080"), ("timelineResolutionHeight", "1920")]:
        p.SetSetting(k, v)
    step("project " + name)
    pool = p.GetMediaPool()
    root, bins = get_bins(pool)
    step("bins")
    cache = {}
    # import everything first (bins), then build the timeline
    for it in M["video"] + M["audio"]:
        import_into(pool, bins, it["bin"], it["file"], cache)
        step("imported " + bname(it["file"]))
    pool.SetCurrentFolder(root)
    tl = pool.CreateEmptyTimeline(name + " - Edit")
    p.SetCurrentTimeline(tl)
    while tl.GetTrackCount("video") < len(M["videoTracks"]):
        tl.AddTrack("video")
    while tl.GetTrackCount("audio") < len(M["audioTracks"]):
        tl.AddTrack("audio", "stereo")
    for i, t in enumerate(M["videoTracks"], 1):
        tl.SetTrackName("video", i, t)
    for i, t in enumerate(M["audioTracks"], 1):
        tl.SetTrackName("audio", i, t)
    T0 = tl.GetStartFrame()
    step("timeline")
    for it in M["video"]:
        ti = place_video(pool, T0, it, cache[it["file"]])
        step("placed " + bname(it["file"]))
        log.append(("V%d" % it["track"], bname(it["file"]), ti.GetStart() - T0, ti.GetEnd() - T0))
    for it in M["audio"]:
        ti = place_audio(pool, T0, it, cache[it["file"]])
        log.append(("A%d" % it["track"], bname(it["file"]), ti.GetStart() - T0, ti.GetEnd() - T0))
    mk = 0
    for m in M["markers"]:
        mk += 1 if tl.AddMarker(m["frame"], m["color"], m["name"], m.get("note", ""), 1) else 0
    pool.SetCurrentFolder(root)
    pm.SaveProject()
    result = {"project": name, "timeline": tl.GetName(), "end": tl.GetEndFrame() - T0, "placed": len(log), "markers": mk, "items": log}

elif MODE == "update":
    p = pm.GetCurrentProject()
    if not (p.GetName().startswith(M["ep"] + " v") or p.GetName().startswith(re.sub(r" v\d+$", "", M["project"]) + " v")):
        raise Exception("open project is %s, expected %s vN" % (p.GetName(), M["ep"]))
    tl = p.GetCurrentTimeline()
    pool = p.GetMediaPool()
    root, bins = get_bins(pool)
    T0 = tl.GetStartFrame()
    cache = {}
    swapped = []
    for it in M["video"]:
        cur = [t for t in tl.GetItemListInTrack("video", it["track"]) if base(t.GetName()) == base(it["file"])]
        if cur and cur[0].GetName() == bname(it["file"]):
            continue  # already the latest version
        if cur:
            tl.DeleteClips(cur)
        mpi = import_into(pool, bins, it["bin"], it["file"], cache)
        ti = place_video(pool, T0, it, mpi)
        swapped.append((bname(it["file"]), ti.GetStart() - T0, ti.GetEnd() - T0))
    # SFX: rebuild A2 + A3 from the manifest (simple, and keeps the no-repeat rule visible)
    for tr in (2, 3):
        old = tl.GetItemListInTrack("audio", tr)
        if old:
            tl.DeleteClips(old)
    sfx = []
    for it in [a for a in M["audio"] if a["track"] in (2, 3)]:
        ti = place_audio(pool, T0, it, import_into(pool, bins, it["bin"], it["file"], cache))
        sfx.append((bname(it["file"]), it["track"], ti.GetStart() - T0))
    pool.SetCurrentFolder(root)
    pm.SaveProject()
    result = {"project": p.GetName(), "swapped": swapped, "sfx": sfx}
