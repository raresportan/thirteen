from PIL import Image,ImageDraw,ImageFont
import io,struct,math
im=Image.new('RGBA',(1024,1024))
d=ImageDraw.Draw(im)
gold='#f3c879'
d.rounded_rectangle((76,76,948,948),195,'#09242a',gold,12)
d.rounded_rectangle((106,106,918,918),170,outline='#c68a42',width=4)
for r,w in [(368,9),(340,3),(270,3)]:
 d.ellipse((512-r,512-r,512+r,512+r),outline=gold,width=w)
for i in range(60):
 def point(r):return (512+r*math.cos(i*math.pi/30),512+r*math.sin(i*math.pi/30))
 d.line((point(337),point(280 if i%5==0 else 315)),gold,12 if i%5==0 else 5)
d.text((512,490),'13',font=ImageFont.truetype('/System/Library/Fonts/Supplemental/Georgia Bold.ttf',335),anchor='mm',fill=gold)
d.polygon([(472,715),(512,685),(552,715),(512,745)],'#dd623c')
b=b''
for size,tag in [(16,'icp4'),(32,'icp5'),(64,'icp6'),(128,'ic07'),(256,'ic08'),(512,'ic09'),(1024,'ic10')]:
 o=io.BytesIO();im.resize((size,size),Image.Resampling.LANCZOS).save(o,format='PNG');p=o.getvalue()
 b+=tag.encode()+struct.pack('>I',len(p)+8)+p
open('src/Thirteen.icns','wb').write(b'icns'+struct.pack('>I',len(b)+8)+b)
