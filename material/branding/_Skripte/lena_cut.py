import sys, subprocess, os
src, out = sys.argv[1], sys.argv[2]
names = ["winkt","tipp","denkt","lupe","daumen","laptop","stopp","liest"]
w, h = map(int, subprocess.check_output(["identify","-format","%w %h",src]).split())
cw, ch = w//4, h//2
os.makedirs(out, exist_ok=True)
for i,n in enumerate(names):
    x, y = (i%4)*cw, (i//4)*ch
    dst = f"{out}/Lena_{n}.png"
    # crop, add white border, floodfill background from corner -> transparent, trim
    subprocess.check_call(["convert", src, "-crop", f"{cw}x{ch}+{x}+{y}", "+repage",
        "-bordercolor","white","-border","4",
        "-alpha","set","-fuzz","12%","-fill","none","-draw","color 0,0 floodfill",
        "-channel","A","-morphology","Erode","Disk:1","+channel",
        "-trim","+repage", dst])
print("ok")
