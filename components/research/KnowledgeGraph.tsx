'use client';

import { useMemo, useState, useRef, useEffect } from 'react';
import ForceGraph2D from 'react-force-graph-2d';
import type { Artifact, Mission } from '@/lib/types';
import { useTimeStore } from '@/lib/timeStore';

type GraphGroup = 'MISSION' | 'DESTINATION' | 'ARTIFACT' | 'ORGANIZATION';
type GraphNode = {
    id: string;
    name: string;
    group: GraphGroup;
    val: number;
    category?: string;
    year?: number;
};
type GraphLink = {
    source: string | GraphNode;
    target: string | GraphNode;
    label: string;
};
type MissionRecord = Mission & { destination?: string };

export default function KnowledgeGraph({ artifacts, missions }: { artifacts: Artifact[]; missions: Mission[] }) {
    const [focusedNode, setFocusedNode] = useState<GraphNode | null>(null);
    const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
    const containerRef = useRef<HTMLDivElement>(null);
    const currentYear = useTimeStore((state) => state.currentYear);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            const entry = entries[0];
            if (entry) {
                setDimensions({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height,
                });
            }
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    const graphData = useMemo(() => {
        const nodesMap = new Map<string, GraphNode>();
        const links: GraphLink[] = [];
        const activeArtifacts = artifacts.filter((artifact) => !artifact.year || artifact.year <= currentYear);

        (missions as MissionRecord[]).forEach((mission) => {
            const missionId = `m_${mission.id}`;
            nodesMap.set(missionId, {
                id: missionId,
                name: mission.name,
                group: 'MISSION',
                val: 5,
            });

            if (mission.destination) {
                const destinationId = `dest_${mission.destination}`;
                nodesMap.set(destinationId, {
                    id: destinationId,
                    name: mission.destination,
                    group: 'DESTINATION',
                    val: 3,
                });
                links.push({ source: missionId, target: destinationId, label: 'TARGETS' });
            }
        });

        activeArtifacts.forEach((artifact) => {
            nodesMap.set(`a_${artifact.id}`, {
                id: `a_${artifact.id}`,
                name: artifact.name,
                group: 'ARTIFACT',
                val: 2,
                category: artifact.category,
                year: artifact.year,
            });

            if (artifact.mission && nodesMap.has(`m_${artifact.mission}`)) {
                links.push({
                    source: `a_${artifact.id}`,
                    target: `m_${artifact.mission}`,
                    label: 'PART OF',
                });
            }
            if (artifact.organization) {
                const organizationId = `org_${artifact.organization}`;
                nodesMap.set(organizationId, {
                    id: organizationId,
                    name: artifact.organization,
                    group: 'ORGANIZATION',
                    val: 4,
                });
                links.push({
                    source: `a_${artifact.id}`,
                    target: organizationId,
                    label: 'OPERATED BY',
                });
            }
        });

        return { nodes: Array.from(nodesMap.values()), links };
    }, [artifacts, missions, currentYear]);

    return (
        <div ref={containerRef} className="relative w-full h-[600px] bg-slate-950">
            <ForceGraph2D
                width={dimensions.width}
                height={dimensions.height}
                graphData={graphData}
                nodeLabel="name"
                nodeAutoColorBy="group"
                onNodeClick={(node) => setFocusedNode(node as GraphNode)}
                linkColor={() => 'rgba(255,255,255,0.2)'}
                cooldownTicks={50}
            />
            {focusedNode && (
                <div className="absolute bottom-4 right-4 bg-slate-900 border border-cyan-500 p-4 font-mono text-xs w-64 text-slate-300 z-10 shadow-xl">
                    <div className="text-cyan-400 font-bold mb-2">{focusedNode.name}</div>
                    <div className="text-slate-500 mb-1">TYPE: {focusedNode.group}</div>
                    {focusedNode.group === 'ARTIFACT' && (
                        <>
                            <div className="mb-1">CATEGORY: {focusedNode.category || 'UNSPECIFIED'}</div>
                            {focusedNode.year && <div>YEAR: {focusedNode.year}</div>}
                        </>
                    )}
                    <button
                        type="button"
                        onClick={() => setFocusedNode(null)}
                        className="mt-4 px-3 py-1 bg-slate-800 hover:bg-slate-700 border border-slate-600 w-full text-slate-300 transition-colors"
                    >
                        CLOSE
                    </button>
                </div>
            )}
        </div>
    );
}
