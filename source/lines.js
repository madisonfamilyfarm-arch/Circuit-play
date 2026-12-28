/* ===== lesson words (also used to record the voices) ===== */
const PARTSAY={
battery:"This is a battery. Think of it like a water pump, but for electricity. It pushes from the plus end, and whatever leaves has to find its way back to the minus end. No way back means nothing moves at all.",
solar:"This is a solar panel. Sunlight hits it, and it pushes electricity, a lot like a battery. Cover it up, and the push stops.",
switch:"This is a switch. It is just a little metal arm. Arm down, the path is complete. Arm up, there is a gap, and electricity cannot jump the gap.",
button:"A push button is a switch with a spring. It only connects while your finger is holding it down. Let go, and it pops open again.",
bulb:"Inside a light bulb there is a very thin wire. When current squeezes through it, that wire gets so hot that it glows. That glow is your light.",
led:"This is an L E D. It is a one way light. Current has to go in the plus side and out the other. It is also delicate, so too much current pops it.",
resistor:"A resistor is like a narrow spot in a pipe. It slows the current down. The colored stripes tell you how much it slows it.",
pot:"This knob is a resistor you can turn. Turn it one way and more current gets through. Turn it the other way and less does.",
motor:"Inside a motor, electricity makes a magnet, and the magnet pushes the shaft around. Swap the two wires, and it spins the other way.",
buzzer:"A buzzer shakes back and forth very fast, and that shaking is the sound you hear.",
bell:"A doorbell uses a magnet to tap a chime. Ding, dong.",
heater:"A heater coil is a long wire that gets hot on purpose. Toasters and stoves work this way.",
pump:"A water pump is a motor with paddles. The paddles push water up a pipe.",
servo:"A servo is a motor that turns to one exact spot and stays there. Here it swings the barn door open.",
fuse:"A fuse is a safety wire. It is made thin on purpose. If something goes wrong and too much current rushes through, the fuse melts first, and everything else stays safe.",
capacitor:"A capacitor is a tiny tank for electricity. It fills up quickly, and when the power stops, it pours back out.",
relay:"A relay is a switch that is flipped by a magnet. Power the coil on one side, and it pulls the switch closed on the other side. The two sides never touch.",
transistor:"A transistor is a switch with no moving parts. A tiny current into the pin called base lets a bigger current flow from C down to E. Computers are full of them.",
light:"A dark sensor watches the light. When it gets dark, it closes, just like a switch that flips itself.",
motion:"A motion sensor notices warm things moving. When something moves, it closes.",
temp:"A heat sensor closes when things get warm.",
water:"A water sensor has two bits of metal. When water touches both, it connects.",
mcu:"This is a microcontroller, a tiny computer. It needs power on the pins marked five V and ground. Its D pins can switch things on, and its I N pins can listen to sensors."
};
/* per job: [hello, [wire words, [wire numbers]]..., why] */
const LESSON=[
["Let's make our very first light. All we need is a battery and a bulb, and two wires.",["First wire. From the plus end of the battery, over to one side of the bulb.",[0]],["Now the second wire, from the other side of the bulb, back home to minus.",[1]],"See the orange dots going around? That is current. It only moves because the loop is complete. Pull off either wire and it stops everywhere at once."],
["A porch light needs to turn off too, so we add a switch.",["Start at plus, and go to the switch.",[0]],["Then from the switch to the bulb.",[1]],["And from the bulb back to minus.",[2]],"The switch sits in the loop. When it opens, it breaks the loop, so the light goes out. It does not matter which side of the bulb the switch is on."],
["Now an L E D. It needs a helper, or it will pop.",["From plus, go into the resistor first.",[0]],["Then from the resistor into the plus side of the L E D.",[1]],["And out the other side, back to minus.",[2]],"Without the resistor, nine volts would push far too much current through that little light. The resistor holds it back to a safe amount."],
["A doorbell should only ring while someone presses it.",["Plus goes to the button.",[0]],["The button goes to the bell.",[1]],["The bell goes back to minus.",[2]],"Hold the button and the loop closes. Ding dong. Let go, and the spring opens it again."],
["Two lamps, both bright. The trick is to give each one its own loop.",["Here is a loop for the first bulb, straight from the battery and back.",[0,1]],["And a second loop for the other bulb, from the very same battery.",[2,3]],"This is called parallel. Each bulb gets the full nine volts. That is how the lights in your house are wired, so one burning out leaves the others on."],
["This time we line the bulbs up, one after the other.",["Plus goes into the first bulb.",[0]],["The first bulb goes straight into the second one.",[1]],["The second one goes back to minus.",[2]],"This is called series. The two bulbs have to share the push, so each one only glows dim. And if one breaks, they both go out."],
["Let's give a fan a speed knob.",["Plus to the knob.",[0]],["Knob to the fan motor.",[1]],["And the motor back to minus.",[2]],"Turning the knob adds or removes resistance. More resistance means less current, and less current means a slower fan."],
["Safety first. We put a fuse right at the start of the loop.",["Plus goes to the fuse before anything else.",[0]],["Fuse to switch.",[1]],["Switch to heater.",[2]],["Heater back to minus.",[3]],"Because the fuse is first, every bit of current has to pass through it. If the fuse melts, the whole loop is dead and safe."],
["A night light should turn itself on when it gets dark.",["Plus goes to the dark sensor.",[0]],["The sensor goes to the lamp.",[1]],["The lamp goes home to minus.",[2]],"The sensor is doing the job your hand would do on a switch. Tap it to pretend the sun went down."],
["Let's make a barn door that opens by itself.",["Plus to the motion sensor.",[0]],["Sensor to the servo.",[1]],["Servo back to minus.",[2]],"When something moves, the sensor closes, the servo gets power, and the door swings. When it is still, the door shuts."],
["When water rises, we want a pump to start on its own.",["Plus to the fuse.",[0]],["Fuse to the water sensor.",[1]],["Sensor to the pump.",[2]],["And the pump back to minus.",[3]],"Water closes the sensor and the pump runs. The fuse is there in case the pump ever jams and pulls too much."],
["A relay lets a small switch control a whole separate circuit.",["First the little circuit. Battery, to switch, to one side of the coil, and back to that battery.",[0,1,2]],["Now the big circuit, with its own battery. It goes through the relay's switch side to the fan.",[3,4,5]],"Flip your switch and the coil becomes a magnet. The magnet pulls the other switch shut, and the fan runs, even though your switch never touches the fan's wires."],
["A transistor lets a whisper of current control a shout.",["Plus to the water sensor, then through a resistor into the base.",[0,1,2]],["Plus also goes to the buzzer, and the buzzer goes to the pin called C.",[3,4]],["Last, pin E goes back to minus.",[5]],"When water touches the sensor, a tiny current sneaks into the base. That opens the door from C to E, and the buzzer gets the big current it needs."],
["Let's make a light that fades away slowly instead of snapping off.",["Battery, to button, to the capacitor, and back.",[0,1,2]],["Then the same spot also feeds the resistor, the L E D, and back to minus.",[3,4,5]],"While you hold the button, the capacitor fills. Let go, and it feeds the light for a little while until it runs empty."],
["Sunshine can run a garden pump with no battery at all.",["One wire from the plus side of the panel to the pump.",[0]],["One wire from the pump back to the panel.",[1]],"Sun on the panel means water flowing. Tap the panel to make a cloud, and watch it stop."],
["Now we give the orders with code. First the wiring.",["The computer gets power. Plus to five V, and minus to ground.",[0,1]],["Then pin D one, through a resistor and the L E D, and down to ground.",[2,3,4]],"Look in the Code tab. Turn on, wait, turn off, wait. It runs from top to bottom, then starts again, forever. That makes it blink."],
["A traffic light takes turns. Three lights, three pins.",["Power for the computer first.",[0,1]],["D one gets the first resistor and light.",[2,3,4]],["D two gets the second.",[5,6,7]],["And D three gets the third.",[8,9,10]],"The code turns one light on, waits, turns it off, and moves to the next. Only one is ever lit."],
["Here the computer listens before it acts.",["Power for the computer.",[0,1]],["The button goes from five V to I N one. That is the computer's ear.",[2,3]],["The buzzer goes from D one to ground. That is its voice.",[4,5]],"The code asks a question. If I N one is on, buzz. That word, if, is how computers make choices."],
["Last one. A smart house, with two senses and two jobs.",["Power for the computer.",[0,1]],["The motion sensor listens on I N one, and the heat sensor on I N two.",[2,3,4,5]],["The lamp is on D one, and the fan is on D two.",[6,7,8,9]],"The program checks each sensor over and over, thousands of times a day. Motion runs the light. Heat runs the fan. You just built a smart house."]
];
const TRYSAY="Now you try. I will take the wires off. Tap one pin, then another, and put it back together. Then press Check.";
const HITEST="Hi. I will be your guide. Let's draw some circuits.";
function lessonLines(){const all=[HITEST,TRYSAY,...Object.values(PARTSAY)];LESSON.forEach(L=>L.forEach(x=>all.push(Array.isArray(x)?x[0]:x)));return [...new Set(all)]}
