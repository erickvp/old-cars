import { Line } from '@react-three/drei';
import type { CarSubsystem, SystemFilter } from '../../types/car';

interface ExplosionGuidesProps {
  subsystems: CarSubsystem[];
  blowUp: number;
  activeFilter: SystemFilter;
}

/**
 * Linhas tracejadas CAD ligando o ponto de ancoragem no chassi até a posição
 * explodida atual de cada subsistema.
 */
export function ExplosionGuides({
  subsystems,
  blowUp,
  activeFilter,
}: ExplosionGuidesProps) {
  if (blowUp <= 3) return null;

  const factor = blowUp / 100;

  return (
    <group>
      {subsystems
        .filter((sub) => sub.interactiveIn3D)
        .map((sub) => {
          const [ax, ay, az] = sub.anchorPoint;
          const [ox, oy, oz] = sub.explodeOffset;
          const endPoint: [number, number, number] = [
            ax + ox * factor,
            ay + oy * factor,
            az + oz * factor,
          ];
          const isDimmed = activeFilter !== 'all' && activeFilter !== sub.id;

          return (
            <group key={`guide-${sub.id}`}>
              <Line
                points={[sub.anchorPoint, endPoint]}
                color={sub.accentColor}
                lineWidth={isDimmed ? 1 : 1.5}
                dashed
                dashScale={14}
                dashSize={0.5}
                gapSize={0.35}
                transparent
                opacity={isDimmed ? 0.2 : 0.72}
              />
              <mesh position={sub.anchorPoint}>
                <sphereGeometry args={[0.022, 8, 8]} />
                <meshBasicMaterial
                  color={sub.accentColor}
                  transparent
                  opacity={isDimmed ? 0.2 : 0.8}
                />
              </mesh>
              <mesh position={endPoint}>
                <sphereGeometry args={[0.026, 8, 8]} />
                <meshBasicMaterial
                  color={sub.accentColor}
                  transparent
                  opacity={isDimmed ? 0.2 : 0.9}
                />
              </mesh>
            </group>
          );
        })}
    </group>
  );
}
