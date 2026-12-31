import type { CourseModuleIndexModel } from "../../../../common/models/CourseIndexModel";

interface GraphCourse {
    title: string;
    description: string;
    index: CourseModuleIndexModel[];
}

interface GraphNode {
    id: string;
    title: string;
    description: string | null;
    href: string;
    kind: "course" | "module" | "lesson";
    x: number;
    y: number;
}

const columnWidth = 246;
const rowHeight = 92;
const padding = 24;
export const nodeWidth = 170;
export const nodeHeight = 64;

function connector(from: GraphNode, to: GraphNode) {
    const middle = nodeHeight / 2;
    if (to.x > from.x) {
        const start = from.x + nodeWidth;
        const end = to.x - 4;
        const bend = (start + end) / 2;
        return `M ${start} ${from.y + middle} C ${bend} ${from.y + middle}, ${bend} ${to.y + middle}, ${end} ${to.y + middle}`;
    }

    const start = from.x + nodeWidth;
    const end = to.x + nodeWidth + 4;
    const bend = Math.max(start, end) + 26;
    return `M ${start} ${from.y + middle} C ${bend} ${from.y + middle}, ${bend} ${to.y + middle}, ${end} ${to.y + middle}`;
}

export function buildCourseGraph(course: GraphCourse, url: string) {
    const lessons = course.index.flatMap(module => module.lessons);
    const lessonMap = new Map(lessons.map(lesson => [lesson.documentId, lesson]));
    const inbound = new Map<string, number>();
    const columns = new Map<string, number>();
    for (const lesson of lessons) {
        for (const target of lesson.next) {
            inbound.set(target, (inbound.get(target) ?? 0) + 1);
        }
    }

    // Start lessons in column two, then place each successor to the right of its predecessors.
    const ready = lessons.filter(lesson => !inbound.has(lesson.documentId));
    for (const lesson of ready) {
        const column = columns.get(lesson.documentId) ?? 2;
        for (const target of lesson.next) {
            const successor = lessonMap.get(target);
            if (!successor) {
                continue;
            }
            columns.set(target, Math.max(columns.get(target) ?? 2, column + 1));
            const remaining = (inbound.get(target) ?? 0) - 1;
            inbound.set(target, remaining);
            if (remaining === 0) {
                ready.push(successor);
            }
        }
    }

    const nodes: GraphNode[] = [];
    const edges: { from: string; to: string }[] = [];
    let row = 0;

    for (const module of course.index) {
        const moduleId = `module-${module.documentId}`;
        const counts = new Map<number, number>();
        const targets = new Set(module.lessons.flatMap(lesson => lesson.next));
        const entries = module.lessons.filter(lesson => !targets.has(lesson.documentId));
        for (const lesson of entries.length ? entries : module.lessons.slice(0, 1)) {
            edges.push({ from: moduleId, to: `lesson-${lesson.documentId}` });
        }
        edges.push({ from: "course", to: moduleId });

        for (const lesson of module.lessons) {
            const id = `lesson-${lesson.documentId}`;
            const column = columns.get(lesson.documentId) ?? 2;
            const inColumn = counts.get(column) ?? 0;
            counts.set(column, inColumn + 1);
            nodes.push({
                id,
                title: lesson.title,
                description: lesson.description,
                href: `${url}/${lesson.slug}`,
                kind: "lesson",
                x: padding + column * columnWidth,
                y: padding + (row + inColumn) * rowHeight,
            });
            for (const target of lesson.next) {
                edges.push({ from: id, to: `lesson-${target}` });
            }
        }

        const rows = Math.max(1, ...counts.values());
        nodes.push({
            id: moduleId,
            title: module.title,
            description: module.description,
            href: `#module-${module.slug}`,
            kind: "module",
            x: padding + columnWidth,
            y: padding + (row + (rows - 1) / 2) * rowHeight,
        });
        row += rows;
    }

    nodes.push({
        id: "course",
        title: course.title,
        description: course.description,
        href: "#course-overview",
        kind: "course",
        x: padding,
        y: padding + Math.max(0, (row - 1) / 2) * rowHeight,
    });
    nodes.sort((a, b) => a.x - b.x || a.y - b.y);

    const byId = new Map(nodes.map(node => [node.id, node]));
    const connections = edges.flatMap(edge => {
        const from = byId.get(edge.from);
        const to = byId.get(edge.to);
        return from && to ? [{
            ...edge,
            path: connector(from, to),
            isNext: from.kind === "lesson",
        }] : [];
    });

    return {
        nodes,
        connections,
        width: Math.max(...nodes.map(node => node.x)) + nodeWidth + 40,
        height: Math.max(...nodes.map(node => node.y)) + nodeHeight + 128,
    };
}
