export default function HandSVG({ activeFinger, side }) {
  const getFill = (finger) =>
    activeFinger === finger ? "#4caf50" : "#e0e0e0";

  return (
    <svg width="250" height="250" viewBox="0 0 250 250">
      {side === "left" && (
        <g transform="translate(20, 20)">
          <path d="M40,160 Q30,160 25,140 L10,80 Q8,70 18,68 Q28,66 30,80 L40,130"
            fill={getFill("left-pinky")} />
          <path d="M50,150 L45,50 Q43,40 55,38 Q67,36 65,50 L70,130"
            fill={getFill("left-ring")} />
          <path d="M80,150 L85,30 Q87,20 99,18 Q111,16 105,30 L100,130"
            fill={getFill("left-middle")} />
          <path d="M115,150 L135,45 Q137,35 149,37 Q161,39 155,50 L130,135"
            fill={getFill("left-index")} />
          <path d="M130,140 Q150,140 175,165 Q185,175 170,185 Q155,195 135,175 L115,155"
            fill={getFill("left-thumb")} />
          <path d="M30,160 Q80,140 130,160 L120,220 Q75,230 35,220 Z"
            fill="#cfd8dc" />
        </g>
      )}

      {side === "right" && (
        <g transform="translate(20, 20)">
          <path d="M105,160 Q115,160 120,140 L135,80 Q137,70 127,68 Q117,66 115,80 L105,130"
            fill={getFill("right-pinky")} />
          <path d="M95,150 L100,50 Q102,40 90,38 Q78,36 80,50 L75,130"
            fill={getFill("right-ring")} />
          <path d="M65,150 L60,30 Q58,20 46,18 Q34,16 40,30 L45,130"
            fill={getFill("right-middle")} />
          <path d="M30,150 L10,45 Q8,35 -4,37 Q-16,39 -10,50 L15,135"
            fill={getFill("right-index")} />
          <path d="M15,140 Q-5,140 -30,165 Q-40,175 -25,185 Q-10,195 10,175 L30,155"
            fill={getFill("right-thumb")} />
          <path d="M115,160 Q65,140 15,160 L25,220 Q70,230 110,220 Z"
            fill="#cfd8dc" />
        </g>
      )}
    </svg>
  );
}
