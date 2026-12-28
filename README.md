# ဆင်စီးချင်း (Elephant Duel)

ရှေးမြန်မာဘုရင်များ၏ ဆင်စီးချင်းထိုးပွဲကို အခြေခံသော three.js ဂိမ်း။ ၁၂၉၆ မှ ၁၅၉၃ အထိ **အခန်း ၆ ခန်း** ကို အစအဆုံး ကစားနိုင်ပြီး လေ့ကျင့်ပွဲ သုံးဆင့် ပါသည်။ keyboard နှင့် mouse၊ သို့မဟုတ် ဖုန်းလက်မခလုတ်ဖြင့် ကစားသည်။ ဖုန်းအစစ်တွင် မစမ်းရသေး။

![ခေါင်းစဉ်](docs/img/play-title.jpg)

```bash
npm install
npm run dev
```

<http://localhost:5250> ကို ဖွင့်ပါ။ Art style ပုံများ: `/?c=duel` `/?c=kings` `/?c=eye` `/?c=low`

| စာရွက် | |
| --- | --- |
| [၁ ဇာတ်လမ်း](docs/01-story.md) | အခန်း ၆ ခန်း၊ သမိုင်းကိုးကားချက် |
| [၂ ဂိမ်းစနစ်](docs/02-mechanics.md) | စီးချင်းအဆင့်၊ တိုင်းတာချက်၊ ခလုတ်၊ အစီအစဉ် |
| [၃ material](docs/03-materials.md) | ဖိုင်၊ license |
| [၄ art style](docs/04-art-style.md) | ပုံ၊ အရောင်၊ အလင်း |
| [၅ အသံ](docs/05-sound.md) | တူရိယာ၊ တီးလုံး၊ ဆင်သံ၊ ကိုးကားချက် |

| Code | |
| --- | --- |
| `src/duel.js` | စည်းမျဉ်း (ပုံမပါ) |
| `src/mind.js` | ပြိုင်ဘက် AI |
| `src/game.js` | ကစားမှု၊ ခလုတ်၊ ကင်မရာ |
| `src/rig.js` | ဆင်နှင့် ဘုရင် လှုပ်ရှားမှု |
| `src/chapter1.js` … `chapter6.js` | အခန်းတစ်ခန်းစီ၏ စာသားနှင့် ရွေးချယ်မှု |
| `src/eve.js` `src/places.js` | အခန်းများ မျှသုံးသော မြင်ကွင်း၊ နေရာတစ်ခုစီ၏ အလင်း |
| `src/bouts.js` | ကျန်စီးချင်းများနှင့် ပြိုင်ဘက်အကျင့် |
| `src/htaw.js` | ၁၅၅၂ စီးချင်း၏ အဆင့်သုံးဆင့်နှင့် သမိန်ထော၏ အကျင့် |
| `src/tale.js` `src/camp.js` | စကားပြောမျက်နှာပြင်၊ ညစခန်း |
| `src/tend.js` | ညစခန်းတွင် ဆင်ပြုစုသည့် လှုပ်ရှားမှု |
| `src/full.js` `public/manifest.webmanifest` | ဖုန်းတွင် မျက်နှာပြင်အပြည့် ကစားခြင်း (iPhone တွင် Add to Home Screen) |
| `src/look.js` `src/pace.js` | ရုပ်ထွက်အဆင့် ရွေးခြင်း၊ frame ပုံမှန်ဖြစ်အောင် ထိန်းခြင်း |
| `src/hud.js` `src/skin.js` `src/touch.js` | မျက်နှာပြင်၊ ပေရွက်ယွန်းပုံစံ၊ ဖုန်းခလုတ် |
| `src/sound.js` `src/voices.js` `src/music.js` | အသံရောစပ်မှု၊ တူရိယာနှင့် အသံများ၊ နောက်ခံတီးဝိုင်း |
| `src/stage.js` | မြေပြင်၊ တပ်၊ ဆင်တော် |

မျှတမှုစစ်ရန် `node tools/bouts.mjs`၊ စီးချင်းတစ်ပွဲအတွက် `node tools/bouts.mjs 100 1584` (1296၊ 1410၊ 1415၊ 1552၊ 1584၊ 1593a၊ 1593b)။ ခလုတ်အစစ်ဖြင့် ကစားစစ်ပြီး fps တိုင်းရန် `node tools/play.mjs`၊ အခန်းတစ်ခန်းလုံးအတွက် `node tools/story.mjs <ပုံသိမ်းမည့် folder> ch=1`။ ဖုန်းအစစ်ပေါ်တွင် fps ကြည့်ရန် `/?fps=1`၊ ရုပ်ထွက်အဆင့် စမ်းရန် `/?look=0` (ချောမွေ့)၊ `1` (အလယ်)၊ `2` (လှပ)။ ဖုန်းခလုတ်အတွက် `node tools/phone.mjs`၊ အသံအတွက် `node tools/sound.mjs`။ မြင်ကွင်းတစ်ခုချင်း ကြည့်ရန် `/?beat=camp&still=1`။ ညစခန်းလှုပ်ရှားမှု စစ်ရန် `node tools/tend.mjs`။ AI ချင်း တိုက်ပြရန် `/?demo=1&level=2`။

Model ပြန်ဆောက်ရန် (Blender 5.1): `blender -b -P blender/elephant.py`၊ `warrior.py`၊ `extras.py`။ Blender က မူရင်း model ကို `models/` ထဲ ရေးသည်။ ပြီးလျှင် `node tools/pack.mjs` ကို run ပါ။ ဂိမ်းသုံးရန် ချုံ့ထားသော model ကို `public/models/` ထဲ၊ ဖုန်းအတွက် တြိဂံလျှော့ထားသော model ကို `public/models/lite/` နှင့် `bare/` ထဲ ထုတ်ပေးသည်။ စစ်ရန် `python blender/check.py`၊ ဆင်အချိုးအစား စစ်ရန် `python blender/shape.py`။ ပုံရိုက်ရန် `node tools/shot.mjs docs/img duel="c=duel&still=1@1920x1080"`။

## License

[MIT](LICENSE)။ လွတ်လပ်စွာ ကူးယူ၊ ပြင်ဆင်၊ ဖြန့်ဝေ၊ ရောင်းချနိုင်သည်။ မူပိုင်ရှင်အမည်နှင့် license စာသားကို ချန်ထားပါ။ ပြင်ပမှ ယူထားသော အရာများသည် ၎င်းတို့၏ မူရင်း license အတိုင်း ဖြစ်သည်။ စာလုံးများမှာ SIL OFL 1.1 ([Kuttar](public/fonts/Kuttar-OFL.txt)၊ [Gantgaw](public/fonts/Gantgaw-OFL.txt))၊ MakeHuman ကိုယ်ထည်မှာ [CC0](blender/mh/LICENSE.CC0.md) ဖြစ်သည်။
