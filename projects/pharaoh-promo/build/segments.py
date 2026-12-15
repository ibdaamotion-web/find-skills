# (src, src_start, src_dur, out_dur)  -> sequential in VO time starting 0, final shift OFF=0.3 handled by mix
# kind: v=video, i=image(ken burns), c=collage placeholder(black), e=endcard placeholder
SEG = [
 ("v","extras/extra1.mp4",0.0,4.7,4.7),     # 0.0-4.7 pyramids reveal
 ("v","extras/extra2.mp4",0.0,4.0,4.0),     # 4.7-8.7 sphinx
 ("v","scenes/S1.mp4",0.0,4.8,4.8),         # 8.7-13.5 eye opens(10.7) lens(11.7) explosion(13.2)
 ("v","scenes/S2.mp4",0.4,8.5,8.5),         # 13.5-22.0 mask
 ("v","scenes/S3.mp4",0.0,10.0,12.6),       # 22.0-34.6 hieroglyph (0.79x)
 ("v","scenes/S4.mp4",0.0,10.0,11.6),       # 34.6-46.2 crew
 ("v","scenes/S5.mp4",0.0,10.0,10.0),       # 46.2-56.2 restaurant
 ("i","collage/C1-1.jpg",0,0,3.2),          # 56.2-59.4 burger
 ("i","collage/C1-3.jpg",0,0,2.6),          # 59.4-62.0 latte
 ("i","collage/C1-6.jpg",0,0,2.5),          # 62.0-64.5 iced coffee
 ("c","",0,0,5.9),                          # 64.5-70.4 collage 1
 ("v","scenes/S7.mp4",0.0,8.5,8.5),         # 70.4-78.9 product
 ("v","scenes/S8.mp4",0.0,9.6,9.6),         # 78.9-88.5 showroom
 ("c","",0,0,6.1),                          # 88.5-94.6 collage 2
 ("v","scenes/S9.mp4",0.0,10.0,10.6),       # 94.6-105.2 editing
 ("v","scenes/S10.mp4",0.0,5.7,5.7),        # 105.2-110.9 phone rises
 ("v","extras/extra4.mp4",3.0,1.7,1.7),     # 110.9-112.6 infographic
 ("v","scenes/S10.mp4",6.1,3.9,3.9),        # 112.6-116.5 icons
 ("v","scenes/S11.mp4",0.0,9.2,9.2),        # 116.5-125.7 hero walk
 ("e","",0,0,15.6),                         # 125.7-141.3 end card
]
