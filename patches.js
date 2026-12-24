// Chaque patch ne liste que ce qui change par rapport au relevé Antonus.
const Z={v1:0,v2:0,v3:0,no:0,fe:0,po:0,rv:0};
const PATCHES={
'Relevé Antonus':{},
'Basse camionneur':{...Z,v1:6,v3:7,o1:1.3,o3:1.3,fc:1.5,q:4,kb:5,fe:6,a:0,d:4.5,su:2,r:3},
'Lead solo':{...Z,v2:6,v3:6,f2:5.3,fc:4,q:4,fe:3,a:1,d:5,su:8,r:4,vd:3,ls:4,po:3,s265_1350:0,rv:3},
'Flûte':{...Z,v1:6,no:.8,fc:3,q:2,fe:1,a:4,d:5,su:8,r:4,vd:2,ls:3,rv:4},
'Thérémine':{...Z,v1:7,fc:2.5,q:1,a:5,su:10,r:6,po:7,s265_1350:0,vd:6,ls:3,rv:5},
'Droïde bavard':{...Z,v1:7,v2:3,fc:5,q:7,m0:8,m3:5,z1:8,z2:6,a:1,su:9,r:3,rv:2},
'Vent':{...Z,no:8,fc:3,q:7.5,kb:2,x4:6,s510_863:1,o2:1,a:7,su:10,r:8,rv:6},
'Cloche métallique':{...Z,x3:8,y7:9,y8:9,o2:5.3,fc:7,q:1,a:0,d:7,su:0,r:7,rv:5},
'Grosse caisse':{...Z,v1:8,o1:1,fc:2,q:6,kb:2,fe:5,m1:3,a:0,d:3,su:0,r:3},
'Orgue monstre':{...Z,v1:5,v2:5,v3:5,o2:4.6,o3:1.8,fc:6,q:2,a:1,su:10,r:2,vd:2,ls:4,rv:4},
// patchs avec câbles [sortie, entrée]
'Câblé : Wobble':{...Z,v1:6,v3:7,o1:1.5,o3:1.5,fc:2,q:6,fe:6,ls:3,su:10,a:0,r:3,w:[['lfot','fe']]},
'Câblé : Sirène':{...Z,v1:7,fc:7,q:2,m0:6,ls:1,su:10,r:4,w:[['lfot','m0']]},
'Câblé : Ordinateur':{...Z,v1:7,fc:3,q:8,fe:8,z1:10,z2:5,su:10,r:2,rv:3,w:[['sh','fe']]},
'Câblé : Balayage inversé':{...Z,v2:6,v3:6,fc:6,q:7,fe:6,a:6,d:7,su:3,r:5,rv:3,w:[['env','inv'],['invo','fe']]},
'Câblé : FM métal':{...Z,v1:7,m0:7,o3:5,fc:7,q:3,a:0,d:6,su:2,r:5,rv:4,w:[['o3sin','m0']]},
'Câblé : Trémolo':{...Z,v2:6,v3:6,fc:5,q:3,x9:9,ls:4,su:10,r:5,rv:4,w:[['lfot','x9']]},
'Câblé : Robot en anneau':{...Z,x3:9,y7:9,y8:9,o2:4,o3:6,fc:7,q:3,su:9,r:4,rv:3,w:[['o2sin','y7'],['o3tri','y8']]}};
