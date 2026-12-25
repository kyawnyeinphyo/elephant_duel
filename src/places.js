// How each battlefield looks: the air's colour and thickness, the sun, whether a city stands behind, and the colours of the two beasts.
// air: [red, green, blue, thickness], sun: [colour, strength], skin: [ours, theirs]. The look is made up; docs/01-story.md says so.
export const PLACES={
  4:{air:[1,1,1,1],sun:['#ffcb96',8.2],env:.95,city:true,skin:['#574e46','#4b423b']},
  1:{air:[.86,.99,1.04,.9],sun:['#ffe0b6',7.4],env:.95,city:false,skin:['#665c52','#4f4740']},
  2:{air:[.50,.60,.76,2.0],sun:['#dfe0e6',4.6],env:1.0,city:false,skin:['#4a453f','#5b5148']},
  3:{air:[1.18,.74,.56,2.4],sun:['#ff9a5c',7.6],env:.80,city:false,skin:['#5c4c40','#4a433d']},
  5:{air:[1.10,1.10,1.02,1.1],sun:['#fff0d0',9.6],env:1.05,city:true,skin:['#5f564c','#3f3934'],fresh:'#4c463f'},
  '6a':{air:[1.12,1.0,.80,3.2],sun:['#ffd9a0',8.6],env:.95,city:false,skin:['#4d463f','#5a5047']},
  '6b':{air:[.92,.86,.80,6.0],sun:['#f3d2a6',6.4],env:.95,city:false,skin:['#5a5047','#38322d']}};
