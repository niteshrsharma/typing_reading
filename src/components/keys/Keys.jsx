import { useEffect, useState } from "react";
import styles from "./Keys.module.css";
import HandSVG from "./HandSVG";

const fingerMap = {
  // LEFT HAND
  tab: "left-pinky", q: "left-pinky", a: "left-pinky", z: "left-pinky", capslock: "left-pinky", shiftleft: "left-pinky",
  w: "left-ring", s: "left-ring", x: "left-ring",
  e: "left-middle", d: "left-middle", c: "left-middle",
  r: "left-index", f: "left-index", v: "left-index", t: "left-index", g: "left-index", b: "left-index",

  // RIGHT HAND
  y: "right-index", h: "right-index", n: "right-index", u: "right-index", j: "right-index", m: "right-index",
  i: "right-middle", k: "right-middle", ",": "right-middle",
  o: "right-ring", l: "right-ring", ".": "right-ring",
  p: "right-pinky", "[": "right-pinky", "]": "right-pinky", "\\": "right-pinky", "/": "right-pinky", 
  "'": "right-pinky", ";": "right-pinky", enter: "right-pinky", backspace: "right-pinky", shiftright: "right-pinky",

  // THUMB
  space: "right-thumb",
};

export default function Keys() {
  const [activeFinger, setActiveFinger] = useState(null);

  useEffect(() => {
    const handleEvent = (e, isDown) => {
      const key = e.code.toLowerCase().replace("key", "");
      const finger = fingerMap[key] || fingerMap[e.key.toLowerCase()];
      if (finger) setActiveFinger(isDown ? finger : null);
    };

    const down = (e) => handleEvent(e, true);
    const up = (e) => handleEvent(e, false);

    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => {
      window.removeEventListener("keydown", down);
      window.removeEventListener("keyup", up);
    };
  }, []);

  return (
    <div className={styles.handsRoot}>
      <div className={styles.leftHand}>
        <HandSVG side="left" activeFinger={activeFinger} />
      </div>

      <div className={styles.rightHand}>
        <HandSVG side="right" activeFinger={activeFinger} />
      </div>
    </div>
  );
}
