/* ===== a hundred more jobs. Every one of these, and the older ones too, also counts when you just build it in Your house =====
   [name, place, what to do, parts, wires, test, extras]
   parts go up in a row at that place unless they say where. Wires: "+ 1 2 -" means out of battery plus, through part 1, through part 2, back to minus. 3.0 means pin 0 of part 3. */
const J2=[];const JG=(title,L)=>L.forEach(j=>J2.push([title,...j]));const NOISE=["buzzer","bell","speaker","siren"],LAMP=["bulb","led","flood","strings"],BLINK=(k,w=.4)=>[{op:"on",a:k},{op:"wait",a:w},{op:"off",a:k},{op:"wait",a:w}];
JG("In the house",[
["Reading lamp","living","Put a lamp in the living room that a switch turns on and off.",["battery","switch","bulb"],["+ 1 2 -"],Q=>Q.ctl("switch","bulb","living")],
["Party lights in the bedroom","bedroom","Hang string lights in the bedroom, with a switch to turn them on.",["battery","switch","strings"],["+ 1 2 -"],Q=>Q.ctl("switch","strings","bedroom")],
["Night light","bedroom","Make a little light in the bedroom that turns on by itself when it gets dark.",["battery","light","resistor","led"],["+ 1 2 3 -"],Q=>Q.ctl("light",["led","bulb"],"bedroom")],
["Counter lights","kitchen","Light up the kitchen counter with two LEDs. Each one needs a resistor.",["battery","resistor","led","resistor","led"],["+ 1 2 -","+ 3 4 -"],Q=>Q.on("led","kitchen").length>1],
["Dim the lamp","living","Make a lamp you can turn down low with a dimmer knob.",["battery","pot","bulb"],["+ 1 2 -"],Q=>Q.have("pot")&&Q.on("bulb").some(p=>Q.pw(p)<.75),{val:{pot:90}}],
["Bedroom fan","bedroom","It is hot in the bedroom. Put up a fan with a switch.",["battery","switch","motor"],["+ 1 2 -"],Q=>Q.ctl("switch","motor","bedroom")],
["Melt the ice by itself","shop","The back door keeps freezing shut. Make a heater that turns on by itself when it gets cold.",["battery","cold","heater"],["+ 1 2 -"],Q=>Q.ctl(["cold","odd"],"heater")],
["Too hot or too cold","living","Make an alarm that sounds when the room is too hot, and when it is too cold.",["battery","odd","buzzer"],["+ 1 2 -"],Q=>Q.ctl("odd",NOISE)],
["Cool the kitchen","kitchen","Make a kitchen fan that starts by itself when it gets hot.",["battery","temp","motor"],["+ 1 2 -"],Q=>Q.ctl("temp","motor","kitchen")],
["Smoke siren","kitchen","Make a siren that goes off when the smoke detector smells smoke.",["battery","smoke","siren"],["+ 1 2 -"],Q=>Q.ctl("smoke","siren")],
["Leak alarm","shop","Make a noise go off in the workshop when water touches a water sensor.",["battery","water","buzzer"],["+ 1 2 -"],Q=>Q.ctl("water",NOISE,"shop")],
["Doorbell you can see","living","Grandpa cannot hear the doorbell. Make one button ring a bell and light a lamp at the same time.",["battery","button","bell","bulb"],["+ 1 2 -","1.1 3 -"],Q=>Q.ctl("button","bell")&&Q.ctl("button",LAMP)],
["Burglar alarm","living","Make a siren go off when somebody walks into the living room.",["battery","motion","siren"],["+ 1 2 -"],Q=>Q.ctl("motion","siren","living")],
["Welcome mat","porch","Put a floor plate on the porch that rings a bell when you step on it.",["battery","plate@.9,-.1,-6.1,0,1,0","bell"],["+ 1 2 -"],Q=>Q.ctl("plate","bell")],
["Clap on, clap off","bedroom","Make a bedroom lamp you can turn on with a clap.",["battery","clap","bulb"],["+ 1 2 -"],Q=>Q.ctl("clap",LAMP)],
["Stop the burglar","living","A burglar is after your gold trophy. Make a siren that goes off when he sneaks in, with a keypad that turns the alarm off when you type the code.",["battery","motion","keypad","siren"],["+ 1 2 3 -"],Q=>Q.E.burg>0&&Q.ctl("motion",NOISE,0,1)&&Q.ctl("keypad",NOISE,0,1),{nm:{keypad:"Armed"},bg:1}],
["Caught on camera","porch","Somebody keeps sneaking up to the house. Put up a camera, and catch him on it.",["battery","camera"],["+ 1 -"],Q=>Q.L("camera").some(p=>p.see&&p.see[3]==="BURGLAR"),{bg:1}],
["Secret lamp","living","Make a lamp that only works if you know the code.",["battery","keypad","bulb"],["+ 1 2 -"],Q=>Q.ctl("keypad",LAMP)],
["Warm bedroom","bedroom","Put a heater in the bedroom, and protect it with a fuse.",["battery","fuse","heater"],["+ 1 2 -"],Q=>Q.on("heater","bedroom").length&&Q.on("fuse",0,.005,1).length],
["Bubble room","living","Fill the living room with bubbles.",["battery","bubbles"],["+ 1 -"],Q=>Q.on("bubbles","living").length],
["Living room disco","living","Turn the living room into a dance floor, with a disco ball and a speaker.",["battery","disco","speaker"],["+ 1 -","+ 2 -"],Q=>Q.on("disco","living").length&&Q.on("speaker","living").length,{time:"night"}],
["Kitchen is open","kitchen","Hang a glowing sign in the kitchen that you can switch on.",["battery","switch","sign"],["+ 1 2 -"],Q=>Q.ctl("switch","sign","kitchen")],
["Hall light, two switches","bedroom","Run one bedroom lamp from two different switches. Use a pair of 3-way switches.",["battery@-3.45,1.95,.07,0,0,1","sw3@-4.0,1.45,.07,0,0,1","sw3@-2.95,1.45,.07,0,0,1","bulb@-3.45,1.05,.07,0,0,1"],["+ 1.0","1.1 2.1","1.2 2.2","2.0 3 -"],Q=>Q.xor(["bulb","strings"],"bedroom",2)],
["Three switches, one lamp","shop","Run one lamp from three switches. A 4-way switch goes in the middle.",["battery","sw3","sw4","sw3","bulb"],["+ 1.0","1.1 2.0","1.2 2.1","2.2 3.1","2.3 3.2","3.0 4 -"],Q=>Q.xor("bulb",0,3)],
["House guard","porch","Watch the front porch with a camera, and give it a floodlight.",["battery","camera","flood"],["+ 1 -","+ 2 -"],Q=>Q.on("camera","porch").length&&Q.on("flood","porch").length],
["Shut the fan off when you leave","kitchen","Make a kitchen fan that only runs while you are standing on the floor plate.",["battery","plate@2.75,0,-3.3,0,1,0","motor"],["+ 1 2 -"],Q=>Q.ctl("plate","motor")]]);
JG("Workshop lessons",[
["Two lamps, one path","shop","Put two lamps in the same loop, one after the other. See how they both go dim? They have to share.",["battery","bulb","bulb"],["+ 1 2 -"],Q=>Q.on("bulb").filter(p=>Q.pw(p)<.62).length>1],
["Two bright lamps","shop","Now give each lamp its own path to the battery, so both are bright.",["battery","bulb","bulb"],["+ 1 -","+ 2 -"],Q=>Q.on("bulb",0,.85).length>1],
["Both switches","shop","Make a lamp that only lights when two switches are both on.",["battery","switch","switch","bulb"],["+ 1 2 3 -"],Q=>Q.and2(LAMP)],
["Either switch","shop","Make a lamp that lights when one switch or the other is on.",["battery","switch","switch","bulb"],["+ 1 3 -","+ 2 1.1"],Q=>Q.or2(LAMP)],
["Backward fan","shop","Make a fan spin backward. Trade the plus and minus wires.",["battery","motor"],["+ 1.1","1.0 -"],Q=>Q.on("motor").some(p=>p.I<0)],
["Slow fan","shop","Slow a fan down with a dimmer knob or a resistor.",["battery","pot","motor"],["+ 1 2 -"],Q=>Q.have(["pot","resistor"])&&Q.on("motor").some(p=>Q.pw(p)<.72),{val:{pot:45}}],
["Super fan","shop","Hook two batteries in a row, plus to minus, and make a fan go extra fast.",["battery","battery","motor"],["+ 1.0","1.1 2 -"],Q=>Q.on("motor",0,1.4).length],
["Make your own wind","shop","There is no wind indoors, so make some. Blow on a wind turbine with a big fan, and light a lamp with the electricity.",["battery@1.75,1.9,.07,0,0,1","bigfan@2.35,1.9,.07,0,0,1","wind@3.5,1.5,.07,0,0,1","bulb@4.2,1.5,.07,0,0,1"],["+ 1 -","2.1 3 2.0"],Q=>Q.L("wind").some(t=>t.blow&&!t.on&&t.I>.01)&&Q.on(LAMP).length],
["Read the meter","shop","Put a meter in the loop and see how much current a lamp uses.",["battery","meter","bulb"],["+ 1 2 -"],Q=>Q.on("meter",0,.01,1).length],
["Remote switch","shop","Use a relay. A little switch runs the magnet, and the magnet turns on a fan.",["battery","switch","relay","motor"],["+ 1 2.0","2.1 -","+ 2.2","2.3 3 -"],Q=>Q.have("relay")&&Q.L("relay").some(r=>r.st&&r.st.c)&&Q.ctl("switch","motor")],
["Tiny touch, big light","shop","Use a transistor. A little current through a resistor into the base turns on a lamp.",["battery","switch","resistor","transistor","bulb"],["+ 1 2 3.0","+ 4 3.1","3.2 -"],Q=>Q.L("transistor").some(t=>t.st&&t.st.d)&&Q.on(LAMP).length,{val:{resistor:1000}}],
["Fill the tank","shop","Charge up a capacitor. It is a tiny tank for electricity.",["battery","resistor","capacitor"],["+ 1 2.0","2.1 -"],Q=>Q.L("capacitor").some(c=>Math.abs(c.q)>6)],
["One-way street","shop","Put a diode in a lamp loop, pointing the right way.",["battery","diode","bulb"],["+ 1 2 -"],Q=>Q.L("diode").some(d=>d.I>.02)],
["Mix yellow light","shop","Mix red and green on the color LED to make yellow.",["battery","rgb"],["+ 1.0","+ 1.1","1.3 -"],Q=>Q.L("rgb").some(p=>p.lit&&p.lit[0]>.3&&p.lit[1]>.3&&p.lit[2]<.05)],
["Mix white light","shop","Turn on red, green and blue all together. What color do you get?",["battery","rgb"],["+ 1.0","+ 1.1","+ 1.2","1.3 -"],Q=>Q.L("rgb").some(p=>p.lit&&p.lit.every(v=>v>.3))],
["You are the battery","shop","Light a lamp with the hand crank. Hold it down to crank.",["crank","bulb"],["+ 1 -"],Q=>Q.L("crank").some(c=>c.on&&c.I>.01)&&Q.on(LAMP).length],
["Blink without a computer","shop","Make a light blink all by itself with a timer.",["battery","timer","bulb"],["+ 1 2 -"],Q=>Q.blink([...LAMP,"rgb","sign"],0,4,"timer"),{val:{timer:.5}}],
["Count the visitors","living","Count everybody who walks by. Use a motion sensor and a counter, and get it up to three.",["battery","motion","counter"],["+ 1 2 -"],Q=>Q.ctl("motion","counter",0,1)&&Q.L("counter").some(c=>c.cnt>2)],
["Tick counter","shop","Make a timer count by itself, up to five.",["battery","timer","counter"],["+ 1 2 -"],Q=>Q.L("counter").some(c=>c.cnt>4)&&Q.L("timer").some(t=>t.live),{val:{timer:.25}}]]);
JG("Computer jobs",[
["First blink","shop","Program a computer to blink a light.",["battery","mcu","resistor","led"],["+ 1.0","- 1.1","1.4 2 3 1.1"],Q=>Q.blink(LAMP,0,4,"mcu"),{sol:BLINK(0)}],
["Chasing lights","shop","Program three lights that take turns.",["battery","mcu","bulb@4.1,1.75,.07,0,0,1","bulb@4.1,1.3,.07,0,0,1","bulb@4.1,.85,.07,0,0,1"],["+ 1.0","- 1.1","1.4 2 1.1","1.5 3 1.1","1.6 4 1.1"],Q=>Q.blinks([...LAMP,"rgb"],2)>2,{sol:[0,1,2].flatMap(k=>[{op:"on",a:k},{op:"wait",a:.3},{op:"off",a:k}])}],
["Working traffic light","shop","Program a traffic light that goes green, then yellow, then red.",["battery","mcu","traffic"],["+ 1.0","- 1.1","1.4 2.0","1.5 2.1","1.6 2.2","2.3 1.1"],Q=>Q.L("traffic").some(t=>Q.hist(t).cols>=3)&&Q.chip(()=>1),{sol:[2,1,0].flatMap(k=>[{op:"on",a:k},{op:"wait",a:.5},{op:"off",a:k}])}],
["Button asks, computer answers","shop","Wire a button to IN1. Program the computer to light a lamp only while the button is held.",["battery","mcu","button","bulb"],["+ 1.0","- 1.1","1.0 2 1.2","1.4 3 1.1"],Q=>Q.chip((p,r,P)=>P.some(b=>["ifon","ifoff","waitin"].includes(b.op))&&r.in&&r.in.some(x=>x)&&r.out.some(x=>x)),{sol:[{op:"ifon",a:0},{op:"on",a:0},{op:"else"},{op:"off",a:0},{op:"end"},{op:"wait",a:.05}]}],
["Smart fan","shop","Wire a heat sensor to IN1, and program a fan that starts when it gets hot.",["battery","mcu","temp","motor"],["+ 1.0","- 1.1","1.0 2 1.2","1.4 3 1.1"],Q=>Q.have("temp")&&Q.chip((p,r)=>r.in&&r.in.some(x=>x)&&r.out.some(x=>x))&&Q.on("motor",0,.1).length,{sol:[{op:"ifon",a:0},{op:"on",a:0},{op:"else"},{op:"off",a:0},{op:"end"},{op:"wait",a:.1}]}],
["Smile","shop","Make the computer show a picture on its little screen.",["battery","mcu"],["+ 1.0","- 1.1"],Q=>Q.chip((p,r)=>r.pic!==null&&r.pic!==7&&!r.show),{sol:[{op:"pic",a:1},{op:"wait",a:1}]}],
["Roll the dice","shop","Program a dice. Pick a random number, and show it on the screen.",["battery","mcu"],["+ 1.0","- 1.1"],Q=>Q.chip((p,r,P)=>P.some(b=>b.op==="rnd")&&P.some(b=>b.op==="shown")&&r.show),{sol:[{op:"rnd",a:"A",b:6},{op:"shown",a:"A"},{op:"wait",a:1}]}],
["Counting up","shop","Program the screen to count one, two, three, and keep going.",["battery","mcu"],["+ 1.0","- 1.1"],Q=>Q.chip((p,r)=>Q.hist(p).shows>=4),{sol:[{op:"add",a:"A",b:1},{op:"shown",a:"A"},{op:"wait",a:.5}]}],
["Computer song","shop","Program a song with at least five notes.",["battery","mcu"],["+ 1.0","- 1.1"],Q=>Q.chip((p,r,P)=>P.filter(b=>b.op==="note").length>4&&(r.nn||0)>4),{sol:[0,2,4,5,7,4].map(n=>({op:"note",a:n,b:.3}))}],
["Slow glow","shop","Make a lamp fade up and down. Use brightness, not just on and off.",["battery","mcu","bulb"],["+ 1.0","- 1.1","1.4 2 1.1"],Q=>Q.L("mcu").some(p=>p.pw&&Q.hist(p).dims>=3),{sol:[25,50,75,100,75,50].flatMap(v=>[{op:"dim",a:0,b:v},{op:"wait",a:.2}])}],
["Two computers talking","shop","Use two computers. When you press a button on one, a light comes on at the other. They talk by radio.",["battery@1.75,1.9,.07,0,0,1","mcu@2.35,1.45,.07,0,0,1","button@1.75,1.1,.07,0,0,1","mcu@3.4,1.45,.07,0,0,1","bulb@4.2,1.3,.07,0,0,1"],["+ 1.0","- 1.1","1.0 2 1.2","1.0 3.0","1.1 3.1","3.4 4 3.1"],Q=>Q.chips().length>1&&Q.chip((p,r)=>r.sent)&&Q.chip((p,r,P)=>P.some(b=>b.op==="ifgot")&&r.out.some(x=>x)),{sol:[{op:"waitin",a:0},{op:"send",a:1},{op:"wait",a:.5}],sol2:[{op:"ifgot",a:1},{op:"on",a:0},{op:"wait",a:1},{op:"off",a:0},{op:"end"}]}],
["Rover drives a square","front","Program the rover to drive in a square. Repeat blocks save a lot of work.",["rover@-3.4,-.1,-8.4,0,1,0"],[],Q=>Q.L("rover").some(p=>p.on&&(p.odo||0)>3.5&&(p.prog||[]).some(b=>b.op==="turn")),{sol:[{op:"fwd",a:1},{op:"turn",a:90}]}],
["Careful rover","front","Program a rover that looks ahead, and turns before it bumps into things.",["rover@-3.4,-.1,-8.4,0,1,0"],[],Q=>Q.L("rover").some(p=>p.on&&(p.odo||0)>1.5&&(p.prog||[]).some(b=>b.op==="ifahead")),{sol:[{op:"ifahead"},{op:"turn",a:90},{op:"else"},{op:"fwd",a:.25},{op:"end"}]}],
["Rover rings the bell","front","Put a floor plate on the grass, wired to a bell. Then send the rover to roll over it.",["battery","plate@-1.0,-.1,-9.4,0,1,0","bell","rover@-1.0,-.1,-11.3,0,1,0"],["+ 1 2 -"],Q=>Q.ctl("plate","bell")&&Q.L("rover").some(p=>(p.odo||0)>.5)&&Q.L("plate").some(t=>t.rv),{sol:[{op:"fwd",a:2},{op:"wait",a:2}]}]]);
JG("Garage and buggy",[
["Garage light","garage","The garage is dark. Put in a light with a switch.",["battery","switch","bulb"],["+ 1 2 -"],Q=>Q.ctl("switch",LAMP,"garage"),{gd:1}],
["Open the garage","garage","Wind up the garage door with a fan motor, mounted next to the door.",["battery@-14,1.5,-5.3,1,0,0","motor@-14,1.5,-5.95,1,0,0"],["+ 1 -"],Q=>Q.E.gdo,{at:[-10.8,-6.2,-1.75]}],
["Garage door, up and down","garage","Make the garage door go up, and then come back down. Trade the wires, or use two 3-way switches.",["battery@-14,1.95,-5.75,1,0,0","motor@-14,1.5,-5.75,1,0,0","sw3@-14,1.0,-6.15,1,0,0","sw3@-14,1.0,-5.4,1,0,0"],["2.0 1.0","3.0 1.1","- 2.1","- 3.1","+ 2.2","+ 3.2"],Q=>Q.E.gdc,{at:[-10.8,-6.2,-1.75],act:"swap"}],
["Garage keypad","garage","Make the garage door open only for people who know the code.",["battery@-14,1.95,-5.75,1,0,0","keypad@-14,1.4,-5.4,1,0,0","motor@-14,1.4,-6.05,1,0,0"],["+ 1 2 -"],Q=>Q.E.gdo&&Q.ctl("keypad",["motor","servo"]),{at:[-10.8,-6.2,-1.75]}],
["Marble machine","garage","There is a marble machine on the garage wall. A motor next to it lifts the marbles, and they play music on the way down.",["battery@-20.88,2.05,-5.6,1,0,0","motor@-20.88,1.55,-5.6,1,0,0"],["+ 1 -"],Q=>(Q.E.marb||0)>2,{gd:1,at:[-17.6,-7.9,-1.57]}],
["Garage alarm","garage","Protect the garage with a motion sensor and a siren.",["battery","motion","siren"],["+ 1 2 -"],Q=>Q.ctl("motion",NOISE,"garage"),{gd:1}],
["Buggy wash","wash","The farm buggy is covered in mud. Wash it off with a sprinkler.",["battery","sprinkler"],["+ 1 -"],Q=>Q.E.dirt<=0],
["Push-button buggy wash","wash","Make a buggy wash that runs only while you hold a button. Get it all clean.",["battery","button","sprinkler"],["+ 1 2 -"],Q=>Q.E.dirt<=0&&Q.ctl(["button","detonator"],"sprinkler")]]);
JG("Greenhouse and garden",[
["Water the tomatoes","green","The tomatoes are droopy. Put a sprinkler in the greenhouse and grow them big.",["battery","sprinkler"],["+ 1 -"],Q=>Q.E.gh>=1],
["Automatic sprinkler","green","Make a greenhouse sprinkler that turns on and off by itself.",["battery","timer","sprinkler"],["+ 1 2 -"],Q=>Q.blink("sprinkler",0,3,"timer"),{val:{timer:1}}],
["Greenhouse heater","green","Keep the tomatoes warm at night with a heater.",["battery","heater"],["+ 1 -"],Q=>Q.on("heater","green").length,{time:"night"}],
["Greenhouse fan","green","A greenhouse can get too hot. Make a fan that starts by itself when it does.",["battery","temp","motor"],["+ 1 2 -"],Q=>Q.ctl("temp","motor","green")],
["Grow light","green","Help the plants grow after dark with a floodlight that knows when it is night.",["battery","light","flood"],["+ 1 2 -"],Q=>Q.ctl("light",["flood","bulb"],"green"),{time:"night"}],
["Sunshine sprinkler","green","Run a sprinkler on nothing but sunshine.",["solar","sprinkler"],["+ 1 -"],Q=>Q.on("sprinkler").length&&Q.src("solar")],
["Garden sprinkler","back","Water the sunflowers with a sprinkler by the garden.",["battery@1.6,-.1,7.75,0,1,0","sprinkler@2.4,-.1,7.75,0,1,0"],["+ 1 -"],Q=>Q.on("sprinkler","back").length,{at:[-.1,8.7,1.7]}],
["Pond light show","back","Light up the back yard with string lights and a color LED.",["battery","strings","rgb"],["+ 1 -","+ 2.2","2.3 -"],Q=>Q.on("strings","back").length&&Q.on("rgb","back").length,{time:"night"}]]);
JG("Chickens",[
["Feed the chickens","coop","The hens are hungry. Put up a feeder and give it power.",["battery","feeder"],["+ 1 -"],Q=>Q.E.fed>.5],
["Breakfast by itself","coop","Make a chicken feeder that runs on a timer, so nobody has to get up early.",["battery","timer","feeder"],["+ 1 2 -"],Q=>Q.blink("feeder","coop",3,"timer"),{val:{timer:1}}],
["Coop night light","coop","Make a light at the coop that comes on at night.",["battery","light","bulb"],["+ 1 2 -"],Q=>Q.ctl("light",LAMP,"coop"),{time:"night"}],
["Fox alarm","coop","Scare off foxes. Make a siren that goes off when something moves near the coop.",["battery","motion","siren"],["+ 1 2 -"],Q=>Q.ctl("motion",NOISE,"coop"),{time:"night"}],
["Warm coop","coop","Put a heater on the coop, with a switch and a fuse to keep it safe.",["battery","fuse","switch","heater"],["+ 1 2 3 -"],Q=>Q.ctl("switch","heater","coop")&&Q.on("fuse",0,.005,1).length]]);
JG("Cows, sheep and corn",[
["Feed the cows","pasture","Bring the cows over with a feeder at the pasture fence.",["battery","feeder"],["+ 1 -"],Q=>Q.E.cows>.5],
["Call the cows","pasture","Ring a bell at the pasture, and see who comes.",["battery","button","bell"],["+ 1 2 -"],Q=>(Q.E.came||0)>.5],
["Solar cow feeder","pasture","There is no battery out at the pasture. Run the feeder on sunshine or wind.",["solar","feeder"],["+ 1 -"],Q=>Q.on("feeder","pasture").length&&Q.src(["solar","wind"])],
["Cool off the cows","pasture","It is a hot day. Give the cows a sprinkler.",["battery","sprinkler"],["+ 1 -"],Q=>Q.on("sprinkler","pasture").length],
["Pasture floodlight","pasture","Light up the whole pasture at night with a floodlight on a switch.",["battery","switch","flood"],["+ 1 2 -"],Q=>Q.ctl("switch","flood","pasture"),{time:"night"}],
["Shoo the crows","corn","Crows are eating the corn, and the scarecrow is no help. Make a loud noise.",["battery","button","siren"],["+ 1 2 -"],Q=>Q.E.crows>0],
["Automatic scarecrow","corn","Make a scarecrow that works. When a motion sensor sees something, a siren goes off.",["battery","motion","siren"],["+ 1 2 -"],Q=>Q.ctl("motion",NOISE,"corn")],
["Water the corn","corn","The corn is thirsty. Water it until it grows tall.",["battery","sprinkler"],["+ 1 -"],Q=>Q.E.corn>=1],
["Wind-powered water","corn","It is breezy by the corn. Run a sprinkler from a wind turbine.",["wind","sprinkler"],["+ 1 -"],Q=>Q.on("sprinkler").length&&Q.src("wind")]]);
JG("The stage",[
["Stage lights","stage","The show is about to start. Put a floodlight and a color light on the stage.",["battery","flood","rgb"],["+ 1 -","+ 2.0","2.3 -"],Q=>Q.on("flood","stage").length&&Q.on("rgb","stage").length,{time:"eve"}],
["Sound check","stage","Put a speaker on the stage, with a button to test it.",["battery","button","speaker"],["+ 1 2 -"],Q=>Q.ctl("button","speaker","stage")],
["The big show","stage","Put on a show with a disco ball, a speaker and a bubble machine, all at once.",["battery","disco","speaker","bubbles"],["+ 1 -","+ 2 -","+ 3 -"],Q=>["disco","speaker","bubbles"].every(t=>Q.on(t,"stage").length),{time:"night"}],
["Flashing stage","stage","Make the stage lights flash by themselves.",["battery","timer","flood"],["+ 1 2 -"],Q=>Q.blink([...LAMP,"rgb","disco"],"stage",4),{val:{timer:.5},time:"night"}],
["Launch a firework","stage","Set off a firework from far away. Use the detonator and its remote.",["battery","detonator","firework@-10.5,-.1,26.9,0,1,0"],["+ 1 2 -"],Q=>Q.E.boom>0&&Q.ctl(["detonator","button","switch"],"firework"),{time:"night",at:[-10.5,23.4,0]}],
["Laser tripwire","living","Make an alarm with a laser beam. When somebody walks through the beam, it makes noise.",["battery","beam","siren"],["+ 1 2 -"],Q=>Q.ctl("beam",NOISE,0,1)],
["Radio light","barn","Turn on a light with no wire in between. Put a radio sender and a switch in one loop, and a radio listener and a light in another.",["battery","switch","tx","battery","rx","bulb"],["+ 1 2 -","3.1 4.0","4.1 5.0","5.1 3.0"],Q=>Q.on("tx").length&&Q.L("rx").some(p=>p.on&&Math.abs(p.I)>.004)],
["Message board","porch","Put up a display panel by the front door, and give it power. Then tap it to write or draw.",["battery","panel"],["+ 1 -"],Q=>Q.on("panel","porch").length],
["Countdown lamp","bedroom","Make a bedroom lamp that turns itself off. Use the kitchen timer.",["battery","dial","bulb"],["+ 1 2 -"],Q=>Q.ctl("dial",LAMP,"bedroom",1)],
["Emergency stop","garage","Run a fan motor in the garage, with a big red stop button that shuts it off.",["battery","estop","motor"],["+ 1 2 -"],Q=>Q.ctl("estop","motor","garage",1)],
["Animal doorbell","coop","Ring a bell when a chicken walks by, but not when you do.",["battery","animal","bell"],["+ 1 2 -"],Q=>Q.ctl("animal",["bell","buzzer","speaker"],0,1)],
["Car coming","road","Make a light that comes on when a car drives by.",["battery","carsw","beacon"],["+ 1 2 -"],Q=>Q.ctl("carsw",["beacon","bulb","led","flood","strobe","lantern"],0,1)],
["Dancing robot","stage","Put a dancing robot on the stage, with a drum machine to dance to.",["battery","robot","drum"],["+ 1 -","+ 2 -"],Q=>Q.on("robot","stage").length&&Q.on("drum","stage").length],
["Laser show","stage","Give the band a laser show and a spotlight.",["battery","lasers","spot"],["+ 1 -","+ 2 -"],Q=>Q.on("lasers","stage").length&&Q.on("spot","stage").length,{time:"night"}],
["Breakfast time","kitchen","Make some toast. Give the toaster power, and wait for the ding.",["battery","switch","toaster"],["+ 1 2 -"],Q=>Q.E.toast>0],
["Movie snacks","living","Set up a popcorn machine with a switch.",["battery","switch","popcorn"],["+ 1 2 -"],Q=>Q.E.pop>5&&Q.ctl("switch","popcorn",0,1)],
["Raise the flag","front","Raise a flag in the front yard every day, and take it down at night. Use the clock switch.",["battery","clock","flag"],["+ 1 2 -"],Q=>Q.ctl("clock","flag",0,1),{nm:{clock:"Day"}}],
["Balloon party","stage","Blow up a balloon and let it go.",["battery","button","balloon"],["+ 1 2 -"],Q=>Q.E.ball>0],
["Light the game room","den","Go down the stairs in the corner of the bedroom. Put a light in the game room, with a switch.",["battery","switch","bulb"],["+ 1 2 -"],Q=>Q.ctl("switch",[...LAMP,"bigled","lantern","chand","neon"],"den",1)],
["Somebody is downstairs","den","Make a light that comes on by itself when you walk into the game room.",["battery","motion","bulb"],["+ 1 2 -"],Q=>Q.ctl(["motion","beam"],[...LAMP,"bigled","lantern","chand","neon"],"den",1)],
["Band practice","music","Get the music room going. Run a drum machine and a radio.",["battery","drum","radio"],["+ 1 -","+ 2 -"],Q=>Q.on("drum","music").length&&Q.on("radio","music").length],
["Run the washing machine","bath","The washing machine lost its motor. Put a fan motor in the laundry room, with a kitchen timer that shuts it off.",["battery","dial","motor"],["+ 1 2 -"],Q=>Q.ctl("dial","motor","bath",1)],
["Laundry leak","bath","Washing machines can leak. Put a water sensor and a buzzer in the laundry room.",["battery","water","buzzer"],["+ 1 2 -"],Q=>Q.ctl("water",NOISE,"bath",1)],
["Bunk room night light","bunk","Make a night light for the bunk room that comes on at night by itself. Use the clock switch.",["battery","clock","candle"],["+ 1 2 -"],Q=>Q.ctl(["clock","light"],[...LAMP,"candle","lantern","lava","neon"],"bunk",1),{nm:{clock:"Night"}}],
["Radio to the house","bunk","Wires cannot go up the stairs, but a radio can. Put a radio sender in the bunk room.",["battery","button","tx"],["+ 1 2 -"],Q=>Q.ctl("button","tx","bunk",1)],
["Colored smoke","stage","Put a smoke machine on the stage, and pick any color except gray.",["battery","fogger"],["+ 1 -"],Q=>Q.on("fogger","stage").some(p=>p.nm&&p.nm!=="Gray"),{nm:{fogger:"Purple"}}],
["Spooky fog","stage","Fill the stage with low fog at night, and shine a colored light through it.",["battery","fog","rgb"],["+ 1 -","+ 2.2","2.3 -"],Q=>Q.on("fog","stage").length&&Q.on("rgb","stage").length,{time:"night"}],
["Confetti cannon","stage","Fire a confetti cannon with a button.",["battery","button","confetti"],["+ 1 2 -"],Q=>Q.E.conf>0&&Q.ctl(["button","detonator","switch","clap","plate"],"confetti")],
["Glitter bomb","stage","Set off a pretend bomb full of glitter, from far away. Use the detonator and its remote.",["battery","detonator","bomb"],["+ 1 2 -"],Q=>Q.E.glit>0&&Q.ctl(["detonator","button","switch","keypad"],"bomb")],
["Grand finale","stage","Shoot three fireworks at the same time.",["battery","detonator","firework@-12,-.1,26.9,0,1,0","firework@-10.5,-.1,26.9,0,1,0","firework@-9,-.1,26.9,0,1,0"],["+ 1 2 -","1.1 3 -","1.1 4 -"],Q=>Q.L("firework").filter(p=>p.fz).length>2,{time:"night",at:[-10.5,22.8,0]}],
["Fireworks by themselves","stage","Make a firework show that keeps going by itself, with a timer.",["battery","timer","firework@-10.5,-.1,26.9,0,1,0"],["+ 1 2 -"],Q=>Q.E.boom>1&&Q.blink("firework",0,2,"timer"),{val:{timer:2},time:"night",at:[-10.5,23.4,0]}]]);
JG("Airstrip and hangar",[
["Runway lights","strip","A little plane is circling. It can only land if it sees three lights by the runway.",["battery","bulb","bulb","bulb"],["+ 1 -","+ 2 -","+ 3 -"],Q=>Q.E.land>0,{time:"eve"}],
["Runway lights at dusk","strip","Make runway lights that come on by themselves when it gets dark.",["battery","light","bulb","bulb"],["+ 1 2 -","1.1 3 -"],Q=>Q.ctl("light",[...LAMP,"rgb"],"strip"),{time:"night"}],
["Red beacon","strip","Tall things need a blinking light, so planes can see them. Make one blink by the runway.",["battery","timer","resistor","led"],["+ 1 2 3 -"],Q=>Q.blink([...LAMP,"rgb"],"strip",4),{val:{timer:.5},time:"night"}],
["Open the hangar","hangar","Slide the big hangar doors open with a motor.",["battery@7.55,1.95,36,0,0,1","motor@7.55,1.4,36,0,0,1"],["+ 1 -"],Q=>Q.E.hgo,{at:[5.6,39.3,2.7]}],
["Hangar lights","hangar","Put two bright lights in the hangar, with one switch for both.",["battery","switch","bulb","bulb"],["+ 1 2 -","1.1 3 -"],Q=>Q.on(LAMP,"hangar").length>1&&Q.ctl("switch",LAMP,"hangar"),{hg:1}],
["Hangar heater and fan","hangar","Warm up the hangar with a heater, and blow the warm air around with a fan.",["battery","heater","motor"],["+ 1 -","+ 2 -"],Q=>Q.on("heater","hangar").length&&Q.on("motor","hangar").length,{hg:1}]]);
JG("Barn, yard and road",[
["Stop the car","road","A car keeps driving by too fast. Stop it with a red light by the road.",["battery","traffic"],["+ 1.0","1.3 -"],Q=>Q.E.stopT>0],
["Stop and go","road","Let the car stop at a red light, then give it a green one. Use a 3-way switch.",["battery","sw3","traffic"],["+ 1.0","1.1 2.0","1.2 2.2","2.3 -"],Q=>(Q.E.gone||0)>0&&Q.L("traffic").some(t=>t.lit&&t.lit[2]>.15),{act:"car"}],
["Barn light","barn","Put a light in the barn, with a switch.",["battery","switch","bulb"],["+ 1 2 -"],Q=>Q.ctl("switch",LAMP,"barn")],
["Barn smoke alarm","barn","Hay burns easily. Give the barn a smoke detector and a siren.",["battery","smoke","siren"],["+ 1 2 -"],Q=>Q.ctl("smoke",NOISE,"barn")],
["Barn dance","barn","String up lights in the barn and turn on some music.",["battery","strings","speaker"],["+ 1 -","+ 2 -"],Q=>Q.on("strings","barn").length&&Q.on("speaker","barn").length,{time:"eve"}],
["Barn feeder","barn","Put a feeder in the barn with a button, so you can hand out treats.",["battery","button","feeder"],["+ 1 2 -"],Q=>Q.ctl("button","feeder","barn")],
["Snow day","front","Make it snow in the front yard, with a switch to stop it.",["battery","switch","snow"],["+ 1 2 -"],Q=>Q.ctl("switch","snow","front")],
["Glitter trap","front","Hide a floor plate on the front path, so the next person who steps on it gets a glitter surprise.",["battery","plate@-.9,-.1,-10.6,0,1,0","bomb"],["+ 1 2 -"],Q=>Q.E.glit>0&&Q.ctl(["plate","motion"],"bomb")],
["Yard light that sees you","front","Make a floodlight in the front yard that comes on when you walk up.",["battery","motion","flood"],["+ 1 2 -"],Q=>Q.ctl("motion",["flood","bulb"],"front"),{time:"night"}],
["Driveway bell","front","Put a floor plate on the front path, so a bell rings when somebody comes.",["battery","plate@-.9,-.1,-10.6,0,1,0","bell"],["+ 1 2 -"],Q=>Q.ctl("plate",NOISE,0)&&Q.L("plate").some(p=>Q.at(p,"front"))],
["Rain bell","back","Make a bell ring in the back yard when it starts to rain.",["battery","water","bell"],["+ 1 2 -"],Q=>Q.ctl("water",NOISE,"back")],
["Farm stand","front","Open a farm stand by the gate, with a glowing sign and string lights.",["battery","sign","strings"],["+ 1 -","+ 2 -"],Q=>Q.on("sign","front").length&&Q.on("strings","front").length,{time:"eve"}],
["Creek power","back","Let the creek make electricity. Mount a water wheel on the board beside the creek, and light a lamp.",["wheel@9,1.35,2.25,-1,0,0","bulb@9,1.35,2.95,-1,0,0"],["+ 1 -"],Q=>Q.src("wheel")&&Q.on(LAMP).length,{at:[6.5,3.8,2.2]}],
["Save the sunshine","back","Fill up a rechargeable battery with a solar panel, at least halfway. Plus goes to plus.",["solar","recharge"],["+ 1.1","1.0 -"],Q=>Q.L("recharge").some(p=>p.soc>.5)&&Q.have(["solar","wind","wheel","crank","rod"])],
["Light from saved power","back","Run a lamp from a rechargeable battery that you filled up yourself. No regular batteries allowed.",["solar","recharge","switch","bulb"],["+ 1.1","1.0 -","1.1 2 3 1.0"],Q=>Q.L("recharge").some(p=>p.soc>.2)&&Q.on(LAMP).length&&!Q.have("battery")],
["Catch the lightning","back","Make it rain from the More menu, and catch a bolt with a lightning rod. Store it in a rechargeable battery.",["rod","recharge"],["+ 1.1","1.0 -"],Q=>Q.L("recharge").some(p=>p.soc>.5)&&(Q.E.zaps||0)>0,{rain:1}],
["Sun and wind","back","Use a solar panel and a wind turbine together to run one lamp, day or night.",["solar","wind","bulb"],["+ 2 -","1.1 0.1","1.0 0.0"],Q=>Q.src("solar")&&Q.src("wind")&&Q.on(LAMP).length]]);

JG("Horses and the jail",[
["Call the horses","paddock","Put a bell at the horse paddock, with a button. Ring it, and see who comes.",["battery","button","bell"],["+ 1 2 -"],Q=>(Q.E.hcame||0)>.5],
["Feed the horses","paddock","The horses are hungry. Put up a feeder at the paddock and give it power.",["battery","feeder"],["+ 1 -"],Q=>(Q.E.hfed||0)>.5],
["Breakfast for horses","paddock","Make the horse feeder run on a timer, so nobody has to get up early.",["battery","timer","feeder"],["+ 1 2 -"],Q=>Q.blink("feeder","paddock",3,"timer"),{val:{timer:1}}],
["Lights for the evening ride","paddock","Hang string lights at the paddock that turn on by themselves when it gets dark.",["battery","light","strings"],["+ 1 2 -"],Q=>Q.ctl("light","strings","paddock"),{time:"eve"}],
["Horse thief alarm","paddock","Make a siren go off when somebody sneaks up to the horses.",["battery","motion","siren"],["+ 1 2 -"],Q=>Q.ctl("motion","siren","paddock")],
["Light up the jail","jail","The jail is dark at night. Put up a floodlight that turns on by itself.",["battery","light","flood"],["+ 1 2 -"],Q=>Q.ctl("light","flood","jail"),{time:"night"}],
["Watch the burglar","jail","Point a camera at the jail, so the sheriff can keep an eye on the burglar.",["battery","camera"],["+ 1 -"],Q=>Q.on("camera","jail").length],
["Jail break alarm","jail","Make a noise go off when something crosses a light beam by the jail.",["battery","beam","buzzer"],["+ 1 2 -"],Q=>Q.ctl("beam",NOISE,"jail")]]);

JG("Scout the dog",[
["Scout says hello","dog","A clap switch hears loud noises, and Scout is loud. Make a light come on by his house when he barks.",["battery","clap","bulb"],["+ 1 2 -"],Q=>Q.E.dogclap&&Q.on(LAMP,"dog").length,{dog:1}],
["Warm doghouse","dog","It gets cold at night. Put a heater by the doghouse that turns on by itself when it is freezing.",["battery","cold","heater"],["+ 1 2 -"],Q=>Q.ctl("cold","heater","dog")],
["Hot dog","dog","Scout is panting. Make a fan turn on by itself when it gets hot by the doghouse.",["battery","temp","motor"],["+ 1 2 -"],Q=>Q.ctl("temp",["motor","bigfan"],"dog")],
["Night light for Scout","dog","Scout does not like the dark. Give him a light that comes on at night.",["battery","light","bulb"],["+ 1 2 -"],Q=>Q.ctl("light",LAMP,"dog"),{time:"night"}]]);

/* turn the short form into jobs the house understands */
const WINS=["That works. Nice job.","It works, and you built it.","Perfect. That is good wiring.","Look at that. It works.","Done, and done right.","That is exactly it."];
{const MC={den:3,music:3,bath:3,bunk:3,living:3,bedroom:3,porch:3,front:3,kitchen:3,barn:4,stage:6,green:6,hangar:6};
J2.forEach(([g,n,pl,d,ps,ws,t,x={}],ji2)=>{const P=PLACES[pl],f=frameOf(P.nrm),auto=ps.map((s,i)=>s.includes("@")?-1:i).filter(i=>i>=0),mc=MC[pl]||5,W=k=>ps[k]==="mcu"?1.35:1,rows=auto.length>mc?[auto.slice(0,Math.ceil(auto.length/2)),auto.slice(Math.ceil(auto.length/2))]:[auto],p=ps.map(s=>{const[ty,q]=s.split("@");return q?[ty,...q.split(",").map(Number)]:[ty]});
 rows.forEach((R,ri)=>{let u=-R.reduce((a,k)=>a+W(k),0)/2;R.forEach(k=>{const c=u+W(k)/2;u+=W(k);const y=P.o[1]-ri*.5;p[k].push(...[0,1,2].map(m=>+(P.o[m]+f.r[m]*c*P.w+(m===1?y-P.o[1]:0)).toFixed(3)),...P.nrm)})});
 const s=[],nd=(tk)=>tk==="+"?"0.1":tk==="-"?"0.0":tk;ws.forEach(w=>{const T2=w.split(" ");let at=null;T2.forEach(tk=>{if(/^\d+$/.test(tk)){if(at)s.push([at,tk+".0"]);at=tk+".1"}else{const q=nd(tk);if(at)s.push([at,q]);at=q}})});
 const cnt={};ps.forEach(q=>{const k=T[q.split("@")[0]].n;cnt[k]=(cnt[k]||0)+1});const key=p[p.length-1];
 HJ.push(Object.assign({q:1,j2:1,g,k:"j"+ji2,n,d,why:d,hint:"One way to do it: "+Object.entries(cnt).map(([k,c])=>c>1?c+" of "+k.toLowerCase():k.toLowerCase()).join(", ")+". You can put them anywhere that makes sense. Tap Show me to see it built.",win:WINS[ji2%WINS.length],at:[P.at[0],P.at[1],P.at[2],.03],ring:[key[0],key.slice(1,4),key.slice(4)],p,s,test:t,code:x.sol?1:0,pl},x.val?{val:x.val}:{},x.time?{time:x.time}:{},x.at?{at:[...x.at,.03]}:{},x.sol?{sol:x.sol,rsol:x.sol,sol2:x.sol2}:{},{gd:x.gd,hg:x.hg,act:x.act,rain:x.rain,nmv:x.nm,bg:x.bg,dog:x.dog}))})}
/* how the older jobs look when you build them in Your house without opening them */
const FREE={
 door:Q=>Q.D.shut,latch:Q=>Q.L("servo").some(p=>p.link&&power(p)>.3)&&Q.near("lock",[-.18,1.55,-5.2],1.1),pin:Q=>Q.L("servo").some(p=>p.link)&&Q.ctl("keypad","servo"),
 smoke:Q=>Q.on("motor","kitchen").length||Q.near("motor",[2.2,1.5,-1.8],3.6),flood:Q=>Q.on("pump","shop").length||Q.near("pump",[.6,1.3,.2],2.2),dark:Q=>Q.on(["bulb","led"],"bedroom").length,ice:Q=>Q.near("heater",[5,1.2,4.8],2.4),
 bridge:Q=>Q.near("motor",[9,1.35,2.25],2.6),updown:Q=>Q.D.brUp&&Q.D.brDn,coon:Q=>Q.ctl("motion",NOISE,"front"),lock:Q=>Q.L("rgb").some(p=>p.lit&&p.lit[0]>.3&&p.lit[2]>.3&&p.lit[1]<.1&&V3.dist((p.host||p).pos,[11.6,1.4,2.2])<3),
 crate:Q=>Q.near("lock",[15,3.1,.8],1.9),chest:Q=>Q.blink("led","barn",5,"mcu"),porch:Q=>Q.ctl("light",LAMP,"porch"),hall:Q=>Q.ctl("motion",LAMP,"living"),puddle:Q=>Q.Y.sucked,
 chicks:Q=>Q.near("heater",[-3.1,1.2,9.9],1.9),garden:Q=>Q.on(["pump","sprinkler"],"back").length&&Q.src("solar"),train:Q=>Q.D.laps>=2,rocket:Q=>Q.D.space,cannon:Q=>Q.D.cans,
 rain:Q=>Q.ctl("water",NOISE,"front"),party:Q=>Q.blink("rgb","barn",4,"mcu"),smokes:Q=>["living","kitchen","bedroom","shop"].every(r=>Q.on("motor",r).length),detect:Q=>Q.ctl("smoke","motor"),
 rover1:Q=>Q.L("rover").some(p=>(p.odo||0)>3&&p.on&&(p.prog||[]).some(b=>b.op==="turn")),maze:Q=>Q.D.behind,guard:Q=>Q.on("camera","porch").length||Q.on("camera","front").length,
 "Workshop lamp":Q=>Q.on("bulb","shop").length,"Kitchen light":Q=>Q.ctl("switch",LAMP,"kitchen"),"Through the wall":Q=>Q.on("bulb","bedroom").length&&Q.L("battery").some(p=>Q.at(p,"shop")),"Front doorbell":Q=>Q.L("button").some(p=>Q.at(p,"porch"))&&Q.ctl("button","bell"),
 "Living room fan":Q=>Q.on("motor","living").length&&Q.on("bulb","living").length&&Q.on("fuse",0,.005,1).length,"Garden pump":Q=>Q.on("pump","back").length&&Q.src("solar"),
 "Smart house":Q=>Q.L("motion").length&&Q.L("temp").length&&Q.chip((p,r)=>r.in.some(v=>v)&&r.out.some(v=>v)),"Lamp with two switches":Q=>Q.xor("bulb","living",2)};
