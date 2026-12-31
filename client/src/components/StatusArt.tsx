import type { ReactNode } from "react";
import type { StatusCode } from "../lib/status";

type Point = [x: number, y: number];

const EDGE = 130;
const DEPTH = 34;

// Outer rings run clockwise and holes the other way, so walls know which side is outside
const DIGITS: Record<string, Point[][]> = {
  0: [
    [[0, 0], [100, 0], [100, 150], [0, 150]],
    [[34, 34], [34, 116], [66, 116], [66, 34]],
  ],
  1: [[[14, 0], [67, 0], [67, 116], [100, 116], [100, 150], [0, 150], [0, 116], [33, 116], [33, 34], [14, 34]]],
  2: [[[0, 0], [100, 0], [100, 92], [34, 92], [34, 116], [100, 116], [100, 150], [0, 150], [0, 58], [66, 58], [66, 34], [0, 34]]],
  3: [[[0, 0], [100, 0], [100, 150], [0, 150], [0, 116], [66, 116], [66, 92], [20, 92], [20, 58], [66, 58], [66, 34], [0, 34]]],
  4: [[[0, 0], [34, 0], [34, 62], [66, 62], [66, 0], [100, 0], [100, 150], [66, 150], [66, 96], [0, 96]]],
  5: [[[0, 0], [100, 0], [100, 34], [34, 34], [34, 58], [100, 58], [100, 150], [0, 150], [0, 116], [66, 116], [66, 92], [0, 92]]],
  9: [
    [[0, 0], [100, 0], [100, 150], [0, 150], [0, 116], [66, 116], [66, 92], [0, 92]],
    [[34, 34], [34, 58], [66, 58], [66, 34]],
  ],
};

const iso = (x: number, y: number, z: number): Point => [(x - y) * 0.866, (x + y) * 0.5 - z];
const poly = (...points: Point[]) => points.map((p) => p.map((n) => n.toFixed(1)).join()).join(" ");

const FLOOR = poly(iso(0, 0, 0), iso(EDGE, 0, 0), iso(EDGE, EDGE, 0), iso(0, EDGE, 0));
const LID = poly(iso(0, 0, EDGE), iso(EDGE, 0, EDGE), iso(EDGE, EDGE, EDGE), iso(0, EDGE, EDGE));
const LEFT = poly(iso(0, EDGE, EDGE), iso(EDGE, EDGE, EDGE), iso(EDGE, EDGE, 0), iso(0, EDGE, 0));
const RIGHT = poly(iso(EDGE, EDGE, EDGE), iso(EDGE, 0, EDGE), iso(EDGE, 0, 0), iso(EDGE, EDGE, 0));
const OUTLINE = poly(iso(0, 0, EDGE), iso(EDGE, 0, EDGE), iso(EDGE, 0, 0), iso(EDGE, EDGE, 0), iso(0, EDGE, 0), iso(0, EDGE, EDGE));

function Digit({ digit, side, at, delay }: { digit: string; side: "left" | "right"; at: Point; delay: number }) {
  const dir = side === "left" ? 1 : -1;
  const rings = DIGITS[digit]!;
  const face = rings.map((ring) => `M${poly(...ring)}Z`).join("");
  const walls = rings
    .flatMap((ring) =>
      ring.map(([x1, y1], i) => {
        const [x2, y2] = ring[(i + 1) % ring.length]!;
        const up = x2 > x1;
        const across = (y2 - y1) * dir > 0;
        const points = poly([x1, y1], [x2, y2], [x2 + DEPTH * dir, y2 - DEPTH], [x1 + DEPTH * dir, y1 - DEPTH]);
        return { points, up, seen: up || across, near: ((x1 + x2) * dir - y1 - y2) / 2 };
      }),
    )
    .filter((wall) => wall.seen)
    .sort((a, b) => a.near - b.near);
  const id = `sa-digit-${digit}-${side}`;

  return (
    <g className="sa-drop" style={{ animationDelay: `${delay}ms` }}>
      <g transform={`matrix(.751 ${0.433 * dir} 0 .867 ${at.join(" ")})`}>
        <clipPath id={id}>
          <path d={face} clipRule="evenodd" />
        </clipPath>
        {walls.map(({ points, up }) => (
          <polygon key={points} points={points} fill={up ? "#e6eff5" : "#6d8ba1"} stroke="#29465a" strokeWidth="1" strokeLinejoin="round" />
        ))}
        <g clipPath={`url(#${id})`}>
          <path d={face} fill="#030a10" fillRule="evenodd" />
          <path d="M-20 60L120 -30V4L-20 94ZM-20 104L120 14V22L-20 112ZM-20 176L120 86V128L-20 218Z" fill="url(#sa-streak)" />
          <path className="sa-shine" d="M-60 0H-30L-70 150H-100Z" fill="#fff" opacity=".55" />
          <path d={face} fill="none" stroke="url(#sa-frame)" strokeWidth="15" />
        </g>
        <path d={face} fill="none" stroke="#29465a" strokeWidth="1.2" strokeLinejoin="round" />
      </g>
    </g>
  );
}

function Fish({ sad, bubble }: { sad?: boolean; bubble?: boolean }) {
  return (
    <g>
      {bubble && <circle cx="-5" r="39" fill="#8fd0f5" fillOpacity=".35" stroke="#7fb4d3" strokeWidth="2" />}
      <g className="sa-tail">
        <path d="M-15 0C-24 -5 -31 -19 -40 -16C-35 -7 -35 7 -40 16C-31 19 -24 5 -15 0Z" fill="#ff9a3d" />
        <path d="M-20 0L-35 -8M-20 0H-34M-20 0L-35 8" stroke="#e2540a" strokeWidth="1.4" strokeLinecap="round" />
      </g>
      <path d="M-8 -11C-4 -23 8 -22 11 -12Z" fill="#e2540a" />
      <path d="M25 0C19 -17 -9 -18 -20 -3V3C-9 18 19 17 25 0Z" fill="#ff7a1a" />
      <path d="M22 6C14 15 -4 15 -17 5C-4 9 10 9 22 6Z" fill="#ffc58f" />
      <path className="sa-fin" d="M-1 3C-7 4 -12 10 -10 13C-4 13 2 10 3 5Z" fill="#e2540a" />
      <g className="sa-blink">
        <circle cx="12" cy="-4" r="5.6" fill="#fff" />
        <circle cx="13.6" cy="-3.6" r="3.1" fill="#030a10" />
        <circle cx="14.8" cy="-5" r="1" fill="#fff" />
      </g>
      <path d={sad ? "M18 6Q20.5 3 23 5" : "M18 4Q21 7 23.5 3"} fill="none" stroke="#a83a02" strokeWidth="1.6" strokeLinecap="round" />
      {sad && <path d="M6 -12L14 -14" stroke="#a83a02" strokeWidth="1.8" strokeLinecap="round" />}
      {bubble && <path d="M-31 -14A30 30 0 0 1 -14 -29" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" />}
    </g>
  );
}

const Bubbles = () =>
  [[-34, 0], [12, 900], [44, 1700], [-8, 2500]].map(([x, delay]) => (
    <circle key={x} className="sa-bubble" cx={x} cy="60" r={x! % 4 ? 3 : 4.5} style={{ animationDelay: `${delay}ms` }} />
  ));

function Tank({ children, front, waterClass }: { children?: ReactNode; front?: ReactNode; waterClass?: string }) {
  const level = EDGE * 0.8;
  const surface = [iso(0, 0, level), iso(EDGE, 0, level), iso(EDGE, EDGE, level), iso(0, EDGE, level)];
  return (
    <g>
      <polygon points={FLOOR} transform="translate(0 14)" fill="#000" opacity=".28" />
      <polygon points={OUTLINE} fill="#030a10" />
      <path d={[iso(0, 0, EDGE), iso(EDGE, 0, 0), iso(0, EDGE, 0)].map((end) => `M0 0L${end.join(" ")}`).join("")} stroke="#5d7c92" strokeWidth="3" />
      <g clipPath="url(#sa-tank)">
        <g className={waterClass}>
          <polygon points={poly(surface[3]!, surface[2]!, surface[1]!, iso(EDGE, 0, -EDGE), iso(EDGE, EDGE, -EDGE), iso(0, EDGE, -EDGE))} fill="url(#sa-water)" />
          <polygon className="sa-surface" points={poly(...surface)} fill="#9cc9e2" />
        </g>
        {children}
        <g className="sa-glint" fill="url(#sa-streak)">
          <path d="M-113 -10L0 -92V-70L-113 12ZM0 20L113 -62V-54L0 28ZM0 92L113 10V34L0 116Z" opacity=".5" />
        </g>
      </g>
      <g fill="none" strokeLinejoin="round">
        {[["#29465a", "13"], ["url(#sa-frame)", "10"]].map(([stroke, width]) => (
          <g key={stroke} stroke={stroke} strokeWidth={width}>
            <polygon points={LID} />
            <polygon points={LEFT} />
            <polygon points={RIGHT} />
          </g>
        ))}
      </g>
      {front}
    </g>
  );
}

const Lock = () => (
  <g transform="translate(0 62)">
    <g className="sa-lock">
      <path d="M-11 -10V-21A11 11 0 0 1 11 -21V-10" fill="none" stroke="#29465a" strokeWidth="10" />
      <path d="M-11 -10V-21A11 11 0 0 1 11 -21V-10" fill="none" stroke="#e6eff5" strokeWidth="6" />
      <rect x="-21" y="-12" width="42" height="34" rx="7" fill="#ff7a1a" stroke="#29465a" strokeWidth="2" />
      <path d="M0 0V9" stroke="#030a10" strokeWidth="5" strokeLinecap="round" />
      <circle r="4.5" fill="#030a10" />
    </g>
  </g>
);

const Unauthorized = () => (
  <Tank
    front={
      <>
        <g transform="matrix(.866 -.5 0 1 56 34)">
          <circle r="13" fill="#e6eff5" stroke="#29465a" strokeWidth="2" />
          <path d="M0 -2V7" stroke="#030a10" strokeWidth="4" strokeLinecap="round" />
          <circle cy="-3" r="4" fill="#030a10" />
        </g>
        <g className="sa-key">
          <path d="M0 0H42M8 0V10M17 0V8" stroke="#29465a" strokeWidth="10" strokeLinecap="round" />
          <circle cx="54" r="13" fill="none" stroke="#29465a" strokeWidth="11" />
          <path d="M0 0H42M8 0V10M17 0V8" stroke="#ff9a3d" strokeWidth="6" strokeLinecap="round" />
          <circle cx="54" r="13" fill="none" stroke="#ff9a3d" strokeWidth="7" />
        </g>
      </>
    }
  >
    <Bubbles />
    <g transform="translate(-54 30) scale(1.2)">
      <g className="sa-bob">
        <Fish />
      </g>
    </g>
    <polygon className="sa-dark" points={OUTLINE} fill="#030a10" />
    <g className="sa-eyes" fill="#fff">
      <g className="sa-look">
        <circle cx="-62" cy="30" r="7" />
        <circle cx="-40" cy="30" r="7" />
        <circle cx="-60" cy="31" r="3.5" fill="#030a10" />
        <circle cx="-38" cy="31" r="3.5" fill="#030a10" />
      </g>
    </g>
  </Tank>
);

const Forbidden = () => (
  <>
    <Tank front={<Lock />}>
      <Bubbles />
    </Tank>
    <g className="sa-dive">
      <Fish bubble sad />
    </g>
  </>
);

const Broken = () => (
  <>
    <g className="sa-puddle" fill="#5aa0c8">
      <ellipse cx="-66" cy="134" rx="78" ry="17" />
      <ellipse cx="-104" cy="142" rx="34" ry="9" />
    </g>
    <g className="sa-tilt">
      <Tank
        waterClass="sa-drain"
        front={
          <>
            <path className="sa-leak" d="M-60 50C-84 48 -98 82 -100 134" />
            <path className="sa-leak sa-leak-2" d="M-54 58C-70 60 -78 92 -78 136" />
            <path
              d="M-56 54L-72 30L-66 14M-56 54L-40 36L-44 14L-30 2M-56 54L-34 66L-20 58M-56 54L-60 78L-46 92M-72 30L-90 26M-40 36L-24 32"
              fill="none"
              stroke="#fff"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
            <path d="M-56 44L-46 52L-52 64L-66 58Z" fill="#030a10" stroke="#fff" strokeWidth="2" />
          </>
        }
      >
        <g className="sa-sink">
          <g transform="scale(1.15)">
            <g className="sa-flop">
              <Fish sad />
            </g>
          </g>
        </g>
      </Tank>
    </g>
  </>
);

const Crowded = () => (
  <g transform="translate(-34 -100) scale(.92)">
    <Tank>
      <Bubbles />
      {[[-62, 6, 1], [60, -2, -1], [-4, -20, 1], [-48, 48, -1], [44, 42, 1], [0, 26, -1], [-8, 74, 1], [74, 30, -1], [-84, 28, 1]].map(([x, y, dir], i) => (
        <g key={x} transform={`translate(${x} ${y}) scale(${dir! * 1.05} 1.05)`}>
          <g className="sa-shove" style={{ animationDelay: `${i * -230}ms` }}>
            <Fish />
          </g>
        </g>
      ))}
    </Tank>
  </g>
);

const Cleaning = () => (
  <>
    <Tank waterClass="sa-low">
      <g transform="matrix(.866 .5 0 1 -112 -65)">
        {[[24, 44], [52, 30], [86, 58], [40, 84], [76, 96], [104, 78]].map(([x, y], i) => (
          <circle key={x} className="sa-foam" cx={x} cy={y} r={i % 2 ? 8 : 5} style={{ animationDelay: `${i * -500}ms` }} />
        ))}
        <g className="sa-sponge">
          <rect x="-21" y="-10" width="42" height="28" rx="6" fill="#c9560a" />
          <rect x="-21" y="-15" width="42" height="28" rx="6" fill="#ff9a3d" stroke="#29465a" strokeWidth="1.5" />
          <path d="M-12 -7h.1M2 -9h.1M13 -4h.1M-6 3h.1M8 5h.1" stroke="#c9560a" strokeWidth="5" strokeLinecap="round" />
        </g>
      </g>
    </Tank>
    <g transform="translate(168 62)">
      <g className="sa-sway">
        <path d="M-9 -2C-6 12 -38 24 -38 56C-38 88 38 88 38 56C38 24 6 12 9 -2Z" fill="#8fd0f5" fillOpacity=".22" stroke="#b9def2" strokeWidth="2" />
        <path d="M-36 46Q-18 40 0 46T36 46C46 92 -46 92 -36 46Z" fill="#3f8db8" fillOpacity=".75" />
        <path d="M-15 -16L-8 -3H8L15 -16Q0 -9 -15 -16Z" fill="#b9def2" />
        <path d="M-9 -2H9" stroke="#ff7a1a" strokeWidth="5" strokeLinecap="round" />
        <g transform="translate(5 61) scale(.82)">
          <g className="sa-bob">
            <Fish />
          </g>
        </g>
      </g>
    </g>
  </>
);

const Unplugged = () => (
  <>
    <g transform="matrix(.866 -.5 0 1 176 -4)">
      <rect x="-9" y="-9" width="50" height="66" rx="8" fill="#6d8ba1" stroke="#29465a" strokeWidth="1.5" />
      <rect width="50" height="66" rx="8" fill="#030a10" stroke="url(#sa-frame)" strokeWidth="6" />
      <path d="M18 26V40M32 26V40" stroke="#b1cbdd" strokeWidth="5" strokeLinecap="round" />
    </g>
    <g className="sa-plug">
      <path d="M-70 70C20 60 0 150 60 138S70 72 112 66" fill="none" stroke="#29465a" strokeWidth="10" strokeLinecap="round" />
      <path d="M-70 70C20 60 0 150 60 138S70 72 112 66" fill="none" stroke="#b1cbdd" strokeWidth="6" strokeLinecap="round" />
      <g transform="translate(116 64) rotate(-28)">
        <path d="M18 -6H30M18 6H30" stroke="#e6eff5" strokeWidth="4" strokeLinecap="round" />
        <rect x="-6" y="-12" width="25" height="24" rx="6" fill="#ff7a1a" stroke="#29465a" strokeWidth="1.5" />
      </g>
      <g transform="translate(76 78) rotate(-24)">
        <Fish bubble sad />
      </g>
    </g>
    <g transform="translate(-105 0)">
      <Tank>
        <polygon points={OUTLINE} fill="#030a10" opacity=".62" />
      </Tank>
    </g>
  </>
);

const CSS = `
.sa{display:block;width:min(94vw,860px);max-height:62dvh;overflow:visible}
.sa *{transform-box:view-box;transform-origin:0 0}
.sa-drop{animation:sa-drop .7s cubic-bezier(.2,1.3,.4,1) backwards}
.sa-shine{animation:sa-shine 7s ease-in-out infinite}
.sa .sa-tail,.sa .sa-fin,.sa .sa-blink,.sa .sa-surface{transform-box:fill-box}
.sa .sa-tail{transform-origin:100% 50%;animation:sa-tail .45s ease-in-out infinite alternate}
.sa .sa-fin{transform-origin:100% 0;animation:sa-fin .6s ease-in-out infinite alternate}
.sa .sa-blink{transform-origin:50% 50%;animation:sa-blink 3.4s infinite}
.sa .sa-surface{transform-origin:50% 50%;animation:sa-surface 1.8s ease-in-out infinite alternate}
.sa-bubble{fill:none;stroke:#d8ecf8;stroke-width:1.8;animation:sa-bubble 3.2s linear infinite backwards}
.sa-bob{animation:sa-bob 1.6s ease-in-out infinite alternate}
.sa-lap-front{transform:translate(0,78px);animation:sa-lap-front 9s linear infinite}
.sa-lap-back{opacity:0;animation:sa-lap-back 9s linear infinite}
.sa-dive{transform:translate(-92px,-158px);animation:sa-dive 2.6s infinite}
.sa-lock{animation:sa-lock 2.6s infinite}
.sa-key{transform:translate(120px,66px);animation:sa-key 6s ease-in-out infinite}
.sa-dark{animation:sa-dark 6s infinite}
.sa-eyes{animation:sa-eyes 6s infinite}
.sa-look{animation:sa-look 6s infinite}
.sa-drain{animation:sa-drain 7s ease-in-out infinite}
.sa-sink{transform:translate(62px,10px);animation:sa-sink 7s ease-in-out infinite}
.sa-flop{animation:sa-flop 7s infinite}
.sa-low{transform:translateY(64px)}
.sa-foam{fill:#fff;opacity:.8;animation:sa-foam 3s ease-in-out infinite}
.sa-sponge{transform:translate(60px,60px);animation:sa-sponge 4s ease-in-out infinite}
.sa-sway{animation:sa-sway 1.9s ease-in-out infinite alternate}
.sa-plug{animation:sa-plug 3.4s infinite}
.sa-puddle{animation:sa-puddle 7s ease-in-out infinite}
.sa-tilt{animation:sa-tilt 7s infinite}
.sa-leak{fill:none;stroke:#7fc0e4;stroke-width:9;stroke-linecap:round;stroke-dasharray:14 5;animation:sa-leak .5s linear infinite,sa-leak-off 7s infinite}
.sa-leak-2{stroke-width:5;stroke:#b9def2}
.sa-shove{animation:sa-shove 1.1s ease-in-out infinite alternate}
@keyframes sa-drop{from{transform:translateY(-70px);opacity:0}}
@keyframes sa-shine{0%,55%{transform:none}85%,100%{transform:translateX(290px)}}
@keyframes sa-tail{from{transform:scaleX(1.05)}to{transform:scaleX(.55)}}
@keyframes sa-fin{from{transform:rotate(-14deg)}to{transform:rotate(20deg)}}
@keyframes sa-blink{0%,94%,100%{transform:none}97%{transform:scaleY(.08)}}
@keyframes sa-surface{from{opacity:.75;transform:translateY(-2px)}to{opacity:.95;transform:translateY(2px)}}
@keyframes sa-bubble{0%{transform:none;opacity:0}15%{opacity:.9}85%{opacity:.9}100%{transform:translateY(-92px);opacity:0}}
@keyframes sa-bob{from{transform:translateY(-5px) rotate(-3deg)}to{transform:translateY(5px) rotate(3deg)}}
@keyframes sa-lap-front{0%{transform:translate(-290px,-30px) rotate(12deg)}14%{transform:translate(-160px,40px) rotate(14deg)}27%{transform:translate(0,78px)}40%{transform:translate(160px,36px) rotate(-14deg)}52%,100%{transform:translate(290px,-34px) rotate(-12deg)}52.1%,100%{opacity:0}0%,52%{opacity:1}}
@keyframes sa-lap-back{0%,51.9%{opacity:0;transform:translate(290px,-60px)}52%{opacity:1;transform:translate(290px,-60px)}64%{transform:translate(150px,-118px)}76%{transform:translate(0,-150px)}88%{transform:translate(-150px,-118px)}100%{opacity:1;transform:translate(-290px,-60px)}}
@keyframes sa-dive{0%,100%{transform:translate(-92px,-158px) rotate(8deg);animation-timing-function:cubic-bezier(.7,0,1,.6)}30%{transform:translate(-24px,-112px) rotate(48deg)}34%{transform:translate(-18px,-104px) rotate(48deg) scale(.8,1.15);animation-timing-function:cubic-bezier(.1,.7,.4,1)}58%{transform:translate(-104px,-166px) rotate(-28deg)}}
@keyframes sa-lock{0%,32%,62%,100%{transform:none}36%{transform:rotate(12deg)}42%{transform:rotate(-10deg)}48%{transform:rotate(7deg)}55%{transform:rotate(-3deg)}}
@keyframes sa-key{0%,100%{transform:translate(120px,66px) rotate(-8deg)}14%{transform:translate(116px,74px) rotate(-2deg)}30%,34%{transform:translate(66px,30px) rotate(-30deg)}40%,72%{transform:translate(66px,30px) rotate(-30deg) scaleY(-1)}}
@keyframes sa-dark{0%,39%,78%,100%{opacity:.93}41%{opacity:.3}43%{opacity:.7}46%,75%{opacity:0}}
@keyframes sa-eyes{0%,39%,80%,100%{opacity:1}41%,77%{opacity:0}}
@keyframes sa-look{0%,10%{transform:translateX(-14px)}14%,24%{transform:translateX(14px)}28%,100%{transform:none}}
@keyframes sa-drain{0%,6%,100%{transform:none}66%,88%{transform:translateY(80px)}}
@keyframes sa-sink{0%,6%,100%{transform:translate(62px,10px)}66%,88%{transform:translate(54px,66px)}}
@keyframes sa-flop{0%,60%,90%,100%{transform:none}66%{transform:rotate(-14deg)}70%{transform:translateY(-10px) rotate(12deg)}74%{transform:rotate(-12deg)}79%{transform:translateY(-8px) rotate(10deg)}84%{transform:rotate(-8deg)}}
@keyframes sa-foam{0%,100%{opacity:0;r:2px}40%,70%{opacity:.85}}
@keyframes sa-sponge{0%,100%{transform:translate(32px,34px)}20%{transform:translate(98px,40px)}40%{transform:translate(34px,66px)}60%{transform:translate(98px,74px)}80%{transform:translate(34px,98px)}}
@keyframes sa-sway{from{transform:rotate(-5deg)}to{transform:rotate(5deg)}}
@keyframes sa-plug{0%,10%,100%{transform:none;animation-timing-function:ease-in}38%{transform:translate(27px,-15px)}43%,53%{transform:translate(24px,-13px)}48%,58%{transform:translate(28px,-16px);animation-timing-function:cubic-bezier(.2,1.6,.5,1)}72%{transform:translate(-8px,5px)}80%{transform:none}}
@keyframes sa-puddle{0%,8%{transform:translate(-40px,80px) scale(.4);opacity:0}30%{opacity:.75}66%,88%{transform:none;opacity:.75}100%{transform:none;opacity:0}}
@keyframes sa-tilt{0%,3%,9%,100%{transform:none}5%{transform:translateX(-3px)}7%{transform:translateX(3px)}}
@keyframes sa-leak{to{stroke-dashoffset:-19}}
@keyframes sa-leak-off{0%,4%{opacity:0}8%,58%{opacity:1}66%,100%{opacity:0}}
@keyframes sa-shove{from{transform:translate(-5px,3px) rotate(-5deg)}to{transform:translate(6px,-4px) rotate(6deg)}}
`;

const MIDDLE = {
  401: <Unauthorized />,
  403: <Forbidden />,
  404: (
    <Tank>
      <Bubbles />
    </Tank>
  ),
  429: <Crowded />,
  500: <Broken />,
  503: <Cleaning />,
  offline: <Unplugged />,
};

export function StatusArt({ code }: { code: StatusCode }) {
  const [first, second, third] = String(code) as unknown as [string, string, string];
  const zero = second === "0";
  const solo = code === "offline";
  return (
    <svg className="sa" viewBox={zero || solo ? "-255 -185 510 345" : "-300 -232 520 392"} role="img" aria-label={String(code)}>
      <style>{CSS}</style>
      <defs>
        <linearGradient id="sa-frame" x1="0" y1="0" x2="1" y2="1">
          <stop offset=".4" stopColor="#fff" />
          <stop offset="1" stopColor="#b1cbdd" />
        </linearGradient>
        <linearGradient id="sa-streak" x1="0" y1="0" x2="1" y2="0">
          <stop stopColor="#b1cbdd" stopOpacity=".85" />
          <stop offset="1" stopColor="#3d6079" stopOpacity=".25" />
        </linearGradient>
        <linearGradient id="sa-water" x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="#3f8db8" />
          <stop offset=".7" stopColor="#0d2f45" />
        </linearGradient>
        <clipPath id="sa-tank">
          <polygon points={OUTLINE} />
        </clipPath>
      </defs>
      {code === 404 && (
        <g className="sa-lap-back">
          <g transform="scale(-.8 .8)">
            <Fish bubble />
          </g>
        </g>
      )}
      {!zero && MIDDLE[code]}
      {!solo && <Digit digit={first} side="left" at={zero ? [-223, -129] : [-212, -98]} delay={0} />}
      {zero && (
        <g className="sa-drop" style={{ animationDelay: "90ms" }}>
          {MIDDLE[code]}
        </g>
      )}
      {code === 429 && <Digit digit={second} side="left" at={[-112, -40]} delay={90} />}
      {!solo && <Digit digit={third} side="right" at={zero ? [147, -85] : [36, 3]} delay={180} />}
      {code === 404 && (
        <g className="sa-lap-front">
          <Fish bubble />
        </g>
      )}
    </svg>
  );
}
