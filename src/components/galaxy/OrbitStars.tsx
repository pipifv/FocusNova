"use client";
import { useRef, useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

interface OrbitStarsProps {
  count: number;
  planetRadius: number;
  planetColor: string;
}

export function OrbitStars({ count, planetRadius, planetColor }: OrbitStarsProps) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const { dummy, orbitParams } = useMemo(() => {
    const d = new THREE.Object3D();
    const params: { xRadius: number; zRadius: number; speed: number; yOffset: number; startAngle: number }[] = [];
    for (let i = 0; i < count; i++) {
      params.push({
        xRadius: planetRadius * 1.8 + Math.random() * planetRadius * 2,
        zRadius: planetRadius * 1.8 + Math.random() * planetRadius * 2,
        speed: 0.2 + Math.random() * 0.5,
        yOffset: (Math.random() - 0.5) * planetRadius * 0.8,
        startAngle: Math.random() * Math.PI * 2,
      });
    }
    return { dummy: d, orbitParams: params };
  }, [count, planetRadius]);

  const starColor = useMemo(() => new THREE.Color(planetColor), [planetColor]);

  useFrame((_, delta) => {
    if (!meshRef.current) return;
    const time = performance.now() * 0.001;
    for (let i = 0; i < count; i++) {
      const p = orbitParams[i];
      const angle = p.startAngle + time * p.speed;
      const x = Math.cos(angle) * p.xRadius;
      const z = Math.sin(angle) * p.zRadius;
      dummy.position.set(x, p.yOffset, z);
      const t = (Math.sin(angle) + 1) / 2;
      const color = new THREE.Color().lerpColors(new THREE.Color("#FFFFFF"), starColor, t);
      meshRef.current.setColorAt(i, color);
      dummy.scale.setScalar(0.06 + t * 0.04);
      dummy.updateMatrix();
      meshRef.current.setMatrixAt(i, dummy.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
    if (meshRef.current.instanceColor) meshRef.current.instanceColor.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[1, 4, 4]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}
