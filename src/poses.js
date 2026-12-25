// Elephant poses, radians: [roll x, yaw y, pitch z]; pitch + lifts the nose, legs: + swings forward.
const trunk=(a)=>Object.fromEntries(a.map((z,i)=>['t'+i,Array.isArray(z)?z:[0,0,z]]));
export const POSES={
  low:{root:[0,0,-.07],neck:[0,.04,-.12],head:[.05,.05,-.16],jaw:[0,0,-.18],...trunk([.35,.35,.30,.2,.1,-.2,-.35,-.4]),faL:[0,0,.42],fbL:[0,0,-.28],fcL:[0,0,-.06],faR:[0,0,-.30],fbR:[0,0,-.12],fcR:[0,0,.42],haL:[0,0,-.42],hbL:[0,0,.10],hcL:[0,0,.30],haR:[0,0,.30],hbR:[0,0,-.20],hcR:[0,0,-.03],earL:[0,-.75,.05],earR:[0,.75,.05],tail:[0,0,-.7],tail2:[0,0,-.3]},
  high:{root:[0,0,.46],neck:[0,-.05,-.30],head:[-.06,-.08,-.14],jaw:[0,0,-.55],...trunk([.62,.66,.56,.42,.32,.30,.35,.45]),faL:[0,0,.62],fbL:[0,0,-1.45],fcL:[0,0,-.55],faR:[0,0,1.00],fbR:[0,0,-1.05],fcR:[0,0,-.45],haL:[0,0,-.62],hbL:[0,0,.02],hcL:[0,0,.16],haR:[0,0,-.12],hbR:[0,0,-.44],hcR:[0,0,.12],earL:[0,-1.15,.10],earR:[0,1.15,.10],tail:[0,0,-1.3],tail2:[0,0,.4]},
  march:{root:[0,0,.02],neck:[0,0,.05],head:[0,0,.08],...trunk([.25,.3,.25,.1,0,-.2,-.3,-.3])}};
