import subprocess
from playwright.sync_api import sync_playwright
m=subprocess.run(['node','-e',"global.MelaAvatar=require('/home/claude/mela/web/avatar.js');console.log(require('/home/claude/mela/web/art.js').mask())"],capture_output=True,text=True).stdout
rays=''.join(f'<path d="M216,216L{216+500*__import__("math").cos(i*.3927):.0f},{216+500*__import__("math").sin(i*.3927):.0f}L{216+500*__import__("math").cos(i*.3927+.196):.0f},{216+500*__import__("math").sin(i*.3927+.196):.0f}Z" fill="#ffd45a"/>' for i in range(16))
bg=f'<svg width="432" height="432" style="position:absolute;left:0;top:0"><rect width="432" height="432" fill="#F29A1F"/>{rays}</svg>'
fg=f'<div style="position:absolute;left:96px;top:92px;width:240px">{m}</div>'
R='/home/claude/mela/res/mipmap-xxxhdpi/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox']); g=b.new_page(viewport={'width':432,'height':432})
    for n,h in (('ic_b',bg),('ic_f',fg)): g.set_content(f'<body style="margin:0;background:transparent">{h}'); g.screenshot(path=R+n+'.png',omit_background=True)
    g.set_viewport_size({'width':192,'height':192}); g.set_content(f'<body style="margin:0;background:transparent"><div style="width:192px;height:192px;border-radius:50%;overflow:hidden;position:relative"><div style="transform:scale(.667);transform-origin:0 0;position:absolute;left:-48px;top:-48px;width:432px;height:432px">{bg}{fg}</div></div>'); g.screenshot(path=R+'ic.png',omit_background=True); b.close()
