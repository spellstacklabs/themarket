import React, { useEffect, useState } from 'react';

interface Dice3DProps {
  values: [number, number];
  isRolling: boolean;
  size?: number;
}

const FACE_TRANSFORMS: Record<number, { rx: number; ry: number }> = {
  1: { rx: 0, ry: 0 },
  2: { rx: -90, ry: 0 },
  3: { rx: 0, ry: -90 },
  4: { rx: 0, ry: 90 },
  5: { rx: 90, ry: 0 },
  6: { rx: 180, ry: 0 },
};

const PIP_LAYOUTS: Record<number, number[]> = {
  1: [4],
  2: [0, 8],
  3: [0, 4, 8],
  4: [0, 2, 6, 8],
  5: [0, 2, 4, 6, 8],
  6: [0, 2, 3, 5, 6, 8],
};

const SingleDie: React.FC<{ value: number; rolling: boolean; seedOffset: number; size: number }> = ({
  value,
  rolling,
  seedOffset,
  size,
}) => {
  const [spin, setSpin] = useState({ rx: 0, ry: 0, rz: 0 });
  const half = size / 2;

  useEffect(() => {
    if (!rolling) {
      const target = FACE_TRANSFORMS[value] || FACE_TRANSFORMS[1];
      setSpin((prev) => {
        // Snap smoothly forward by a clean multiple of 360 so the cube tumbles organically
        const baseX = Math.ceil(prev.rx / 360) * 360;
        const baseY = Math.ceil(prev.ry / 360) * 360;
        return {
          rx: baseX + target.rx,
          ry: baseY + target.ry,
          rz: 0,
        };
      });
      return;
    }

    const interval = window.setInterval(() => {
      setSpin((prev) => ({
        rx: prev.rx + 150 + ((seedOffset * 47) % 90),
        ry: prev.ry + 190 + ((seedOffset * 63) % 90),
        rz: (prev.rz + 70) % 360,
      }));
    }, 110);

    return () => window.clearInterval(interval);
  }, [rolling, value, seedOffset]);

  const renderFace = (faceVal: number, transform: string) => {
    const pips = PIP_LAYOUTS[faceVal];
    return (
      <div
        className="dice-face"
        style={{ transform }}
      >
        {Array.from({ length: 9 }).map((_, idx) => (
          <div key={idx} className="flex items-center justify-center w-full h-full">
            {pips.includes(idx) && <span className="dice-pip" />}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div
      className="dice-scene select-none"
      style={{ width: size, height: size }}
      aria-label={`Die showing ${value}`}
    >
      <div
        className={`dice-cube ${rolling ? 'rolling' : ''}`}
        style={{
          transform: `translateZ(-${half}px) rotateX(${spin.rx}deg) rotateY(${spin.ry}deg) rotateZ(${spin.rz}deg)`,
        }}
      >
        {renderFace(1, `rotateY(0deg) translateZ(${half}px)`)}
        {renderFace(6, `rotateX(180deg) translateZ(${half}px)`)}
        {renderFace(3, `rotateY(90deg) translateZ(${half}px)`)}
        {renderFace(4, `rotateY(-90deg) translateZ(${half}px)`)}
        {renderFace(2, `rotateX(90deg) translateZ(${half}px)`)}
        {renderFace(5, `rotateX(-90deg) translateZ(${half}px)`)}
      </div>
    </div>
  );
};

export const Dice3D: React.FC<Dice3DProps> = ({ values, isRolling, size = 48 }) => {
  return (
    <div className="flex items-center gap-3">
      <SingleDie value={values[0]} rolling={isRolling} seedOffset={1} size={size} />
      <SingleDie value={values[1]} rolling={isRolling} seedOffset={2} size={size} />
    </div>
  );
};
