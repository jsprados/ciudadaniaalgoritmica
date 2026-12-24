import subprocess,urllib.request,re
for u in ["https://www.aepd.es/documento/ai-00009-2026-advertencia.pdf"]:
    d=urllib.request.urlopen(urllib.request.Request(u,headers={"User-Agent":"Mozilla/5.0"}),timeout=60).read(); open("/tmp/x.pdf","wb").write(d)
    subprocess.run("sudo apt-get install -y -q poppler-utils >/dev/null; pdftotext -layout /tmp/x.pdf /tmp/x.txt",shell=True); t=re.sub(r"\s+"," ",open("/tmp/x.txt").read()); print("PDF",len(t)); print("INI",t[:2500])
    for k in ("intervención humana","currícul","22 ","ADVERTIR","advertencia","responsable del tratamiento"):
        for m in list(re.finditer(k,t))[:4]: print("  #",k,"|",t[max(0,m.start()-250):m.end()+350])
    print("FIN",t[-2500:])
