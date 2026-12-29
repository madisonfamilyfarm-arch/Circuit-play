/* ===== 3D house jobs. place: [type, x,y,z, nx,ny,nz] ===== */
const TIPS={
wall:"There is a wall in the way. Pick the drill to make a hole, or go through where one already is.",
pipe:"That is a water pipe. Never run a wire across it. Go around, over the ceiling.",
gas:"That yellow pipe carries gas. Keep wires well away from it.",
hot:"The stove pipe gets very hot. It would melt the wire. Give it plenty of room.",
glass:"You cannot run a wire across a window. Go above it or below it.",
door:"A wire across a doorway would trip someone. Go up and over the door.",
duct:"The metal air duct is in the way. Its sharp edges can cut a wire. Go underneath it, along the wall.",
stuff:"Something is in the way there. Go around it.",
floor:"A long wire on the floor would trip someone. Run it along the wall or the ceiling."};
const HJ=[
{n:"Workshop lamp",d:"Welcome to the house. The battery is on the workshop wall, and the lamp is on the ceiling. Tap a brass screw, then the wall, then the ceiling, and end on the other screw. Run two wires.",p:[["battery",2.2,1.4,.07,0,0,1],["bulb",2.6,2.7,2.4,0,-1,0]],s:[["0.1","1.1"],["1.0","0.0"]],ok:()=>trial({}).all("bulb")},
{n:"Kitchen light",d:"Wire the switch to the kitchen lamp. The copper water pipes run up the wall between the battery and the switch, so go up and around them.",p:[["battery",2.25,1.4,-.07,0,0,-1],["switch",3.9,1.3,-.07,0,0,-1],["bulb",3.7,2.7,-2.4,0,-1,0]],s:[["0.1","1.0"],["1.1","2.1"],["2.0","0.0"]],ok:onOff("switch","bulb")},
{n:"Through the wall",d:"The battery is in the workshop, but the lamp and switch are in the bedroom. Drill a hole and bring the wires through.",p:[["battery",.07,1.4,.55,1,0,0],["switch",-1.0,1.3,.07,0,0,1],["bulb",-3,2.7,2.7,0,-1,0]],s:[["0.1","1.0"],["1.1","2.1"],["2.0","0.0"]],ok:onOff("switch","bulb")},
{n:"Front doorbell",d:"Put the doorbell to work. The button is outside by the front door, and the bell is far inside, past the metal air duct. You will need to drill to the outside.",p:[["battery",.6,1.5,-5,0,0,1],["button",.1,1.2,-5.2,0,0,-1],["bell",-.7,1.9,-.07,0,0,-1]],s:[["0.1","1.0"],["1.1","2.1"],["2.0","0.0"]],ok:onOff("button","bell")},
{n:"Living room fan",d:"One fuse and one switch run both the fan and the lamp. Give each its own path so both get full power. Watch for the doorway and the duct.",p:[["battery",1.43,1.4,-.65,-1,0,0],["fuse",1.43,1.4,-2.7,-1,0,0],["switch",.9,1.3,-5,0,0,1],["motor",-2.2,2.7,-3.2,0,-1,0],["bulb",-1.2,2.7,-1.0,0,-1,0]],s:[["0.1","1.0"],["1.1","2.0"],["2.1","3.1"],["3.0","0.0"],["2.1","4.1"],["4.0","0.0"]],ok:()=>{const a=trial({switch:false}),b=trial({switch:true});return !b.bad&&a.none("motor")&&a.none("bulb")&&b.all("motor")&&b.all("bulb")}},
{n:"Garden pump",d:"Out in the garden, let the sun run the pump. Wires can lie on the ground out here, but keep them clear of the garden bed.",p:[["solar",2.6,1.5,5.2,0,0,1],["pump",2.6,-.1,8.6,0,1,0]],s:[["0.1","1.1"],["1.0","0.0"]],ok:()=>{const a=trial({solar:false}),b=trial({solar:true});return power(a.get("pump")[0])>.5&&b.none("pump")}},
{n:"Smart house",d:"The big one. The computer is in the workshop. The motion sensor in the living room should run the living room lamp on D1. The heat sensor in the kitchen should run the kitchen fan on D2. Wire it, then write the code.",code:1,p:[["battery",1.75,1.5,.07,0,0,1],["mcu",2.9,1.5,.07,0,0,1],["motion",.0,2.35,-.07,0,0,-1],["temp",2.1,1.5,-.07,0,0,-1],["bulb",-1.0,2.7,-1.0,0,-1,0],["motor",3.8,2.7,-1.6,0,-1,0]],s:[["0.1","1.0"],["0.0","1.1"],["1.0","2.0"],["2.1","1.2"],["1.0","3.0"],["3.1","1.3"],["1.4","4.1"],["4.0","1.1"],["1.5","5.1"],["5.0","1.1"]],sol:JOBS[18].sol,ok:JOBS[18].ok},
{n:"Lamp with two switches",d:"One switch by the front door, one by the bedroom door, and both should run the living room lamp. Two wires join the switches, 1 to 1 and 2 to 2. Power goes to one COM. The lamp goes to the other COM.",p:[["battery",1.43,1.4,-.65,-1,0,0],["sw3",.6,1.3,-5,0,0,1],["sw3",-1.1,1.3,-.07,0,0,-1],["bulb",-1.4,2.7,-3.2,0,-1,0]],s:[["0.1","1.0"],["1.1","2.1"],["1.2","2.2"],["2.0","3.1"],["3.0","0.0"]],ok:()=>flipsAlways("bulb")}
];
const FREEWIN="Hey, you just did a job, and you never even opened it.";
const HWIN="It works. Nice clean wiring.";
