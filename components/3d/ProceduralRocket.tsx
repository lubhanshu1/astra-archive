'use client'
import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'

interface RocketProps {
    exploded: boolean;
    engineeringMode: boolean;
    onFocusPart: (position: THREE.Vector3, target: THREE.Vector3) => void;
}

interface HotspotProps {
    id: string;
    label: string;
    description: string;
    position: [number, number, number];
    cameraPosition: [number, number, number];
    visible: boolean;
    hovered: boolean;
    onHover: (id: string | null) => void;
    onFocusPart: (position: THREE.Vector3, target: THREE.Vector3) => void;
}

function Hotspot({
    id, label, description, position, cameraPosition, visible,
    hovered, onHover, onFocusPart,
}: HotspotProps) {
    return (
        <Html position={position} center distanceFactor={10} zIndexRange={[100, 0]}>
            <div
                className={`group flex items-center gap-2 cursor-pointer transition-opacity ${visible ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onPointerEnter={() => onHover(id)}
                onPointerLeave={() => onHover(null)}
                onClick={(event) => {
                    event.stopPropagation();
                    onFocusPart(new THREE.Vector3(...cameraPosition), new THREE.Vector3(...position));
                }}
            >
                <div className={`w-2 h-2 bg-cyan-400 rounded-full transition-transform ${hovered ? 'scale-150' : ''}`} />
                <div className="bg-slate-900/90 border border-cyan-500/50 p-2 text-xs font-mono whitespace-nowrap backdrop-blur-md">
                    <div className="text-white font-bold">{label}</div>
                    <div className="text-slate-400">{description}</div>
                </div>
            </div>
        </Html>
    );
}

export default function ProceduralRocket({ exploded, engineeringMode, onFocusPart }: RocketProps) {
    const prefersReducedMotion = typeof window !== 'undefined'
        ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
        : false;

    const stage1Ref = useRef<THREE.Group>(null);
    const stage2Ref = useRef<THREE.Group>(null);
    const payloadRef = useRef<THREE.Group>(null);
    const [hovered, setHovered] = useState<string | null>(null);

    const targets = {
        payload: exploded ? 3 : 1.5,
        stage2: 0,
        stage1: exploded ? -3.5 : -2,
    };

    useFrame((_, delta) => {
        const speed = prefersReducedMotion ? 1 : 4 * delta;
        if (payloadRef.current) payloadRef.current.position.y = THREE.MathUtils.lerp(payloadRef.current.position.y, targets.payload, speed);
        if (stage2Ref.current) stage2Ref.current.position.y = THREE.MathUtils.lerp(stage2Ref.current.position.y, targets.stage2, speed);
        if (stage1Ref.current) stage1Ref.current.position.y = THREE.MathUtils.lerp(stage1Ref.current.position.y, targets.stage1, speed);
    });

    const hotspotProps = {
        visible: exploded || engineeringMode,
        hovered: false,
        onHover: setHovered,
        onFocusPart,
    };

    return (
        <group>
            <group ref={payloadRef} position={[0, 1.5, 0]}>
                <mesh>
                    <coneGeometry args={[0.5, 1.5, 32]} />
                    <meshStandardMaterial color="#cbd5e1" metalness={0.5} roughness={0.5} wireframe={engineeringMode} />
                </mesh>
                <Hotspot {...hotspotProps} id="cmd" label="COMMAND MODULE" description="Crew habitat & avionics" position={[0.6, 0, 0]} cameraPosition={[2, 2, 2]} hovered={hovered === 'cmd'} />
            </group>

            <group ref={stage2Ref} position={[0, 0, 0]}>
                <mesh>
                    <cylinderGeometry args={[0.5, 0.8, 1.5, 32]} />
                    <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.4} wireframe={engineeringMode} />
                </mesh>
                <Hotspot {...hotspotProps} id="s2" label="STAGE 2 BOOSTER" description="Orbital insertion propulsion" position={[0.9, 0, 0]} cameraPosition={[3, 0, 3]} hovered={hovered === 's2'} />
                {engineeringMode && (
                    <Html position={[-1, 0, 0]} center className="text-cyan-400 font-mono text-xs whitespace-nowrap opacity-50">
                        Ø 1.6m / L 1.5m
                    </Html>
                )}
            </group>

            <group ref={stage1Ref} position={[0, -2, 0]}>
                <mesh>
                    <cylinderGeometry args={[0.8, 0.8, 2.5, 32]} />
                    <meshStandardMaterial color="#e2e8f0" metalness={0.3} roughness={0.7} wireframe={engineeringMode} />
                </mesh>
                <Hotspot {...hotspotProps} id="s1" label="STAGE 1 CORE" description="Primary liftoff thrust" position={[1, 0, 0]} cameraPosition={[4, -2, 4]} hovered={hovered === 's1'} />
            </group>

            {engineeringMode && <gridHelper args={[10, 20, '#06b6d4', '#1e293b']} position={[0, -3.5, 0]} />}
        </group>
    );
}
