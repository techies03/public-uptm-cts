"use client";

import { toBlob } from "html-to-image";
import { useDeferredValue, useMemo, useRef, useState } from "react";
import {
  Badge,
  Button,
  Code,
  Group,
  Paper,
  Stack,
  Text,
  TextInput,
  Title,
} from "@mantine/core";
import { IconCheck, IconCopy, IconSearch } from "@tabler/icons-react";
import type {
  ErdModel,
  ErdRelation,
  ErdSection,
  PrismaErdData,
} from "@/lib/erd/prisma-erd";

type ErdClientProps = {
  data: PrismaErdData;
};

type Point = {
  x: number;
  y: number;
};

type Rect = {
  x: number;
  y: number;
  width: number;
  height: number;
};

type Side = "top" | "right" | "bottom" | "left";

type PositionedModel = ErdModel & Rect;

type PositionedSection = Omit<ErdSection, "models"> &
  Rect & {
    models: PositionedModel[];
  };

type CanvasLayout = {
  canvasWidth: number;
  canvasHeight: number;
  sections: PositionedSection[];
  models: PositionedModel[];
};

type RoutedRelation = ErdRelation & {
  path: string;
  sourceLabelPoint: Point;
  targetLabelPoint: Point;
};

const GRID_SIZE = 24;
const CARD_WIDTH = 360;
const CARD_HEADER_HEIGHT = 46;
const FIELD_ROW_HEIGHT = 22;
const FIELD_GAP = 8;
const CARD_VERTICAL_PADDING = 14;
const CARD_BODY_PADDING_TOP = 12;
const CARD_BODY_PADDING_BOTTOM = 14;
const MODEL_GAP = 24;
const SECTION_GAP = 72;
const SECTION_HEADER_HEIGHT = 86;
const CANVAS_PADDING = 40;
const OBSTACLE_PADDING = 18;
const ESCAPE_DISTANCE = 54;
const SECTION_COLUMNS = 3;
const SECTION_PADDING_X = 24;
const SECTION_PADDING_BOTTOM = 32;
const SECTION_CARD_COLUMNS = 2;
const SECTION_BORDER_RADIUS = 8;
const WORKSPACE_WIDTH = 3400;
const WORKSPACE_HEIGHT = 2900;
const WORKSPACE_ORIGIN_X = 220;
const WORKSPACE_ORIGIN_Y = 180;
const SECTION_BOX_WIDTH =
  SECTION_PADDING_X * 2 + CARD_WIDTH * SECTION_CARD_COLUMNS + MODEL_GAP;

const DIRECTION_STEPS: Record<Side, { dx: number; dy: number }> = {
  top: { dx: 0, dy: -1 },
  right: { dx: 1, dy: 0 },
  bottom: { dx: 0, dy: 1 },
  left: { dx: -1, dy: 0 },
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function snap(value: number) {
  return Math.round(value / GRID_SIZE) * GRID_SIZE;
}

function buildCanvasLayout(sections: ErdSection[]): CanvasLayout {
  const draftedSections = sections.map<PositionedSection>((section) => {
    const columnCount = Math.max(
      1,
      Math.min(SECTION_CARD_COLUMNS, section.models.length),
    );
    const columnHeights = Array.from(
      { length: columnCount },
      () => CANVAS_PADDING + SECTION_HEADER_HEIGHT,
    );
    const sectionModels: PositionedModel[] = [];

    for (const model of section.models) {
      const fieldCount = Math.max(model.fields.length, 1);
      const height =
        CARD_HEADER_HEIGHT +
        CARD_BODY_PADDING_TOP +
        CARD_BODY_PADDING_BOTTOM +
        fieldCount * FIELD_ROW_HEIGHT +
        Math.max(fieldCount - 1, 0) * FIELD_GAP +
        CARD_VERTICAL_PADDING;
      let targetColumn = 0;

      for (let columnIndex = 1; columnIndex < columnHeights.length; columnIndex += 1) {
        if (columnHeights[columnIndex] < columnHeights[targetColumn]) {
          targetColumn = columnIndex;
        }
      }

      const positionedModel: PositionedModel = {
        ...model,
        x: SECTION_PADDING_X + targetColumn * (CARD_WIDTH + MODEL_GAP),
        y: columnHeights[targetColumn],
        width: CARD_WIDTH,
        height,
      };

      sectionModels.push(positionedModel);
      columnHeights[targetColumn] += height + MODEL_GAP;
    }

    const height =
      Math.max(...columnHeights) - MODEL_GAP + SECTION_PADDING_BOTTOM;

    return {
      ...section,
      x: 0,
      y: CANVAS_PADDING,
      width: SECTION_BOX_WIDTH,
      height,
      models: sectionModels,
    };
  });

  const positionedSections: PositionedSection[] = [];
  const positionedModels: PositionedModel[] = [];

  let rowStartIndex = 0;
  let currentY = WORKSPACE_ORIGIN_Y;

  while (rowStartIndex < draftedSections.length) {
    const rowSections = draftedSections.slice(
      rowStartIndex,
      rowStartIndex + SECTION_COLUMNS,
    );
    let rowHeight = 0;

    rowSections.forEach((section, columnIndex) => {
      const x =
        WORKSPACE_ORIGIN_X + columnIndex * (SECTION_BOX_WIDTH + SECTION_GAP);
      const placedSection: PositionedSection = {
        ...section,
        x,
        y: currentY,
        models: section.models.map((model) => ({
          ...model,
          x: x + model.x,
          y: currentY - CANVAS_PADDING + model.y,
        })),
      };

      positionedSections.push(placedSection);
      positionedModels.push(...placedSection.models);
      rowHeight = Math.max(rowHeight, placedSection.height);
    });

    currentY += rowHeight + SECTION_GAP;
    rowStartIndex += SECTION_COLUMNS;
  }

  const contentRight = Math.max(
    ...positionedSections.map((section) => section.x + section.width),
  );
  const contentBottom = Math.max(
    ...positionedSections.map((section) => section.y + section.height),
  );

  return {
    canvasWidth: Math.max(WORKSPACE_WIDTH, contentRight + WORKSPACE_ORIGIN_X),
    canvasHeight: Math.max(WORKSPACE_HEIGHT, contentBottom + WORKSPACE_ORIGIN_Y),
    sections: positionedSections,
    models: positionedModels,
  };
}

function getRectCenter(rect: Rect): Point {
  return {
    x: rect.x + rect.width / 2,
    y: rect.y + rect.height / 2,
  };
}

function chooseSides(source: Rect, target: Rect): {
  sourceSide: Side;
  targetSide: Side;
} {
  const sourceCenter = getRectCenter(source);
  const targetCenter = getRectCenter(target);
  const dx = targetCenter.x - sourceCenter.x;
  const dy = targetCenter.y - sourceCenter.y;

  if (Math.abs(dx) >= Math.abs(dy) * 0.9) {
    return dx >= 0
      ? { sourceSide: "right", targetSide: "left" }
      : { sourceSide: "left", targetSide: "right" };
  }

  return dy >= 0
    ? { sourceSide: "bottom", targetSide: "top" }
    : { sourceSide: "top", targetSide: "bottom" };
}

function getPort(rect: Rect, side: Side): Point {
  const inset = 18;

  switch (side) {
    case "left":
      return {
        x: rect.x,
        y: clamp(
          snap(rect.y + rect.height / 2),
          rect.y + inset,
          rect.y + rect.height - inset,
        ),
      };
    case "right":
      return {
        x: rect.x + rect.width,
        y: clamp(
          snap(rect.y + rect.height / 2),
          rect.y + inset,
          rect.y + rect.height - inset,
        ),
      };
    case "top":
      return {
        x: clamp(
          snap(rect.x + rect.width / 2),
          rect.x + inset,
          rect.x + rect.width - inset,
        ),
        y: rect.y,
      };
    case "bottom":
    default:
      return {
        x: clamp(
          snap(rect.x + rect.width / 2),
          rect.x + inset,
          rect.x + rect.width - inset,
        ),
        y: rect.y + rect.height,
      };
  }
}

function movePoint(point: Point, side: Side, distance: number): Point {
  const direction = DIRECTION_STEPS[side];

  return {
    x: snap(point.x + direction.dx * distance),
    y: snap(point.y + direction.dy * distance),
  };
}

function offsetPoint(point: Point, side: Side, distance: number): Point {
  const direction = DIRECTION_STEPS[side];

  return {
    x: point.x + direction.dx * distance,
    y: point.y + direction.dy * distance,
  };
}

function toGridPoint(point: Point) {
  return {
    col: Math.round(point.x / GRID_SIZE),
    row: Math.round(point.y / GRID_SIZE),
  };
}

function gridKey(col: number, row: number) {
  return `${col},${row}`;
}

function stateKey(col: number, row: number, direction: Side | "start") {
  return `${col},${row},${direction}`;
}

function buildBlockedGrid(models: Rect[]) {
  const blocked = new Set<string>();

  for (const model of models) {
    const minCol = Math.floor((model.x - OBSTACLE_PADDING) / GRID_SIZE);
    const maxCol = Math.ceil(
      (model.x + model.width + OBSTACLE_PADDING) / GRID_SIZE,
    );
    const minRow = Math.floor((model.y - OBSTACLE_PADDING) / GRID_SIZE);
    const maxRow = Math.ceil(
      (model.y + model.height + OBSTACLE_PADDING) / GRID_SIZE,
    );

    for (let col = minCol; col <= maxCol; col += 1) {
      for (let row = minRow; row <= maxRow; row += 1) {
        blocked.add(gridKey(col, row));
      }
    }
  }

  return blocked;
}

function routeOnGrid(
  start: Point,
  end: Point,
  blockedGrid: Set<string>,
  canvasWidth: number,
  canvasHeight: number,
): Point[] | null {
  const startGrid = toGridPoint(start);
  const endGrid = toGridPoint(end);
  const blocked = new Set(blockedGrid);
  const maxCol = Math.ceil(canvasWidth / GRID_SIZE) + 2;
  const maxRow = Math.ceil(canvasHeight / GRID_SIZE) + 2;

  blocked.delete(gridKey(startGrid.col, startGrid.row));
  blocked.delete(gridKey(endGrid.col, endGrid.row));

  const open: Array<{
    col: number;
    row: number;
    direction: Side | "start";
    g: number;
    f: number;
  }> = [
    {
      col: startGrid.col,
      row: startGrid.row,
      direction: "start",
      g: 0,
      f:
        Math.abs(endGrid.col - startGrid.col) +
        Math.abs(endGrid.row - startGrid.row),
    },
  ];
  const previous = new Map<string, string | null>();
  const visitedCost = new Map<string, number>();

  previous.set(stateKey(startGrid.col, startGrid.row, "start"), null);
  visitedCost.set(stateKey(startGrid.col, startGrid.row, "start"), 0);

  while (open.length > 0) {
    let bestIndex = 0;

    for (let index = 1; index < open.length; index += 1) {
      if (open[index].f < open[bestIndex].f) {
        bestIndex = index;
      }
    }

    const current = open.splice(bestIndex, 1)[0];
    const currentKey = stateKey(current.col, current.row, current.direction);

    if (current.col === endGrid.col && current.row === endGrid.row) {
      const points: Point[] = [];
      let walkKey: string | null = currentKey;

      while (walkKey) {
        const [colText, rowText] = walkKey.split(",");
        points.push({
          x: Number(colText) * GRID_SIZE,
          y: Number(rowText) * GRID_SIZE,
        });
        walkKey = previous.get(walkKey) ?? null;
      }

      return points.reverse();
    }

    (Object.keys(DIRECTION_STEPS) as Side[]).forEach((direction) => {
      const step = DIRECTION_STEPS[direction];
      const nextCol = current.col + step.dx;
      const nextRow = current.row + step.dy;

      if (
        nextCol < 0 ||
        nextRow < 0 ||
        nextCol > maxCol ||
        nextRow > maxRow ||
        blocked.has(gridKey(nextCol, nextRow))
      ) {
        return;
      }

      const turnPenalty =
        current.direction !== "start" && current.direction !== direction
          ? 0.35
          : 0;
      const nextG = current.g + 1 + turnPenalty;
      const nextKey = stateKey(nextCol, nextRow, direction);
      const knownCost = visitedCost.get(nextKey);

      if (knownCost !== undefined && knownCost <= nextG) {
        return;
      }

      visitedCost.set(nextKey, nextG);
      previous.set(nextKey, currentKey);

      open.push({
        col: nextCol,
        row: nextRow,
        direction,
        g: nextG,
        f:
          nextG +
          Math.abs(endGrid.col - nextCol) +
          Math.abs(endGrid.row - nextRow),
      });
    });
  }

  return null;
}

function compressPoints(points: Point[]) {
  const deduped = points.filter((point, index, collection) => {
    const previousPoint = collection[index - 1];
    return (
      !previousPoint ||
      previousPoint.x !== point.x ||
      previousPoint.y !== point.y
    );
  });

  return deduped.filter((point, index, collection) => {
    const previousPoint = collection[index - 1];
    const nextPoint = collection[index + 1];

    if (!previousPoint || !nextPoint) {
      return true;
    }

    const sameVerticalLine =
      previousPoint.x === point.x && point.x === nextPoint.x;
    const sameHorizontalLine =
      previousPoint.y === point.y && point.y === nextPoint.y;

    return !sameVerticalLine && !sameHorizontalLine;
  });
}

function buildSvgPath(points: Point[]) {
  if (points.length === 0) {
    return "";
  }

  return points.reduce(
    (path, point, index) =>
      `${path}${index === 0 ? "M" : " L"} ${point.x} ${point.y}`,
    "",
  );
}

function buildFallbackPoints(
  sourcePort: Point,
  sourceEscape: Point,
  targetEscape: Point,
  targetPort: Point,
): Point[] {
  const horizontalFirst =
    Math.abs(sourceEscape.x - targetEscape.x) >=
    Math.abs(sourceEscape.y - targetEscape.y);

  if (horizontalFirst) {
    return [
      sourcePort,
      sourceEscape,
      { x: targetEscape.x, y: sourceEscape.y },
      targetEscape,
      targetPort,
    ];
  }

  return [
    sourcePort,
    sourceEscape,
    { x: sourceEscape.x, y: targetEscape.y },
    targetEscape,
    targetPort,
  ];
}

function routeRelations(
  relations: ErdRelation[],
  modelMap: Map<string, PositionedModel>,
  blockedGrid: Set<string>,
  canvasWidth: number,
  canvasHeight: number,
): RoutedRelation[] {
  return relations.flatMap((relation) => {
    const sourceModel = modelMap.get(relation.sourceModel);
    const targetModel = modelMap.get(relation.targetModel);

    if (!sourceModel || !targetModel) {
      return [];
    }

    const { sourceSide, targetSide } = chooseSides(sourceModel, targetModel);
    const sourcePort = getPort(sourceModel, sourceSide);
    const targetPort = getPort(targetModel, targetSide);
    const sourceEscape = movePoint(sourcePort, sourceSide, ESCAPE_DISTANCE);
    const targetEscape = movePoint(targetPort, targetSide, ESCAPE_DISTANCE);
    const routePoints = routeOnGrid(
      sourceEscape,
      targetEscape,
      blockedGrid,
      canvasWidth,
      canvasHeight,
    );
    const middlePoints =
      routePoints && routePoints.length > 2 ? routePoints.slice(1, -1) : [];
    const rawPoints =
      routePoints === null
        ? buildFallbackPoints(
            sourcePort,
            sourceEscape,
            targetEscape,
            targetPort,
          )
        : [sourcePort, sourceEscape, ...middlePoints, targetEscape, targetPort];
    const points = compressPoints(rawPoints);

    return [
      {
        ...relation,
        path: buildSvgPath(points),
        sourceSide,
        targetSide,
        sourceLabelPoint: offsetPoint(sourcePort, sourceSide, 28),
        targetLabelPoint: offsetPoint(targetPort, targetSide, 28),
      },
    ];
  });
}

function getSourceCardinalityLabel(relation: ErdRelation) {
  return relation.sourceUnique ? "0..1" : "0..*";
}

function getTargetCardinalityLabel(relation: ErdRelation) {
  return relation.optional ? "0..1" : "1";
}

function getCardinalityWidth(label: string) {
  return Math.max(34, label.length * 7 + 16);
}

function modelMatches(model: ErdModel, query: string) {
  if (!query) {
    return true;
  }

  const haystack = [
    model.name,
    ...model.fields.map((field) => `${field.name} ${field.type}`),
  ]
    .join(" ")
    .toLowerCase();

  return haystack.includes(query);
}

function StatCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <Paper
      withBorder
      radius="lg"
      p="md"
      style={{
        minWidth: 150,
        background: "#ffffff",
      }}
    >
      <Text size="xs" fw={700} c="dimmed" tt="uppercase">
        {label}
      </Text>
      <Text size="xl" fw={800}>
        {value}
      </Text>
    </Paper>
  );
}

function FieldPill({
  label,
  background,
  color,
}: {
  label: string;
  background: string;
  color: string;
}) {
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        minWidth: 28,
        height: 18,
        borderRadius: 999,
        background,
        color,
        fontSize: 10,
        fontWeight: 800,
        letterSpacing: 0.3,
      }}
    >
      {label}
    </span>
  );
}

export default function ErdClient({ data }: ErdClientProps) {
  const [query, setQuery] = useState("");
  const [hoveredModelName, setHoveredModelName] = useState<string | null>(null);
  const [hoveredRelationId, setHoveredRelationId] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<
    "idle" | "copying" | "copied" | "failed"
  >("idle");
  const deferredQuery = useDeferredValue(query.trim().toLowerCase());
  const exportRef = useRef<HTMLDivElement | null>(null);

  const layout = useMemo(() => buildCanvasLayout(data.sections), [data.sections]);
  const positionedSections = layout.sections;
  const positionedModels = layout.models;
  const canvasWidth = layout.canvasWidth;
  const canvasHeight = layout.canvasHeight;
  const modelMap = useMemo(
    () => new Map(positionedModels.map((model) => [model.name, model])),
    [positionedModels],
  );
  const blockedGrid = useMemo(
    () => buildBlockedGrid(positionedModels),
    [positionedModels],
  );
  const routedRelations = useMemo(
    () =>
      routeRelations(
        data.relations,
        modelMap,
        blockedGrid,
        canvasWidth,
        canvasHeight,
      ),
    [
      blockedGrid,
      canvasHeight,
      canvasWidth,
      data.relations,
      modelMap,
    ],
  );
  const matchingModels = useMemo(() => {
    if (!deferredQuery) {
      return new Set<string>();
    }

    return new Set(
      positionedModels
        .filter((model) => modelMatches(model, deferredQuery))
        .map((model) => model.name),
    );
  }, [deferredQuery, positionedModels]);

  const relationHighlight = useMemo(() => {
    if (hoveredRelationId) {
      const activeRelation = routedRelations.find(
        (relation) => relation.id === hoveredRelationId,
      );

      return new Set(
        activeRelation
          ? [activeRelation.sourceModel, activeRelation.targetModel]
          : [],
      );
    }

    if (hoveredModelName) {
      return new Set([hoveredModelName]);
    }

    return matchingModels;
  }, [hoveredModelName, hoveredRelationId, matchingModels, routedRelations]);

  const handleCopyImage = async () => {
    if (!exportRef.current || copyState === "copying") {
      return;
    }

    setCopyState("copying");

    try {
      const blob = await toBlob(exportRef.current, {
        cacheBust: true,
        pixelRatio: 1.5,
        backgroundColor: "#f8fafc",
        width: canvasWidth,
        height: canvasHeight,
        style: {
          width: `${canvasWidth}px`,
          height: `${canvasHeight}px`,
        },
      });

      if (!blob) {
        throw new Error("Failed to generate image blob");
      }

      if (
        typeof ClipboardItem === "undefined" ||
        typeof navigator === "undefined" ||
        !navigator.clipboard?.write
      ) {
        throw new Error("Clipboard API unavailable");
      }

      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);

      setCopyState("copied");
    } catch {
      setCopyState("failed");
    } finally {
      window.setTimeout(() => {
        setCopyState("idle");
      }, 2200);
    }
  };

  return (
    <Stack gap="lg">
      <Stack gap={6}>
        <Title order={2}>Entity Relationship Explorer</Title>
        <Text c="dimmed" maw={920}>
          Generated directly from <Code>{data.schemaPath}</Code>. Every
          connector is routed as an orthogonal path on a grid, and blocked cells
          are carved out around each table so lines cannot pass through table
          bodies.
        </Text>
      </Stack>

      <Group gap="sm">
        <StatCard label="Sections" value={data.sections.length} />
        <StatCard label="Tables" value={data.modelCount} />
        <StatCard label="Relations" value={data.relationCount} />
      </Group>

      <Group justify="space-between" align="center">
        <TextInput
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          placeholder="Highlight a table or field"
          leftSection={<IconSearch size={16} />}
          radius="md"
          style={{ flex: "1 1 420px", maxWidth: 520 }}
        />
        <Button
          variant={copyState === "copied" ? "filled" : "light"}
          color={
            copyState === "copied"
              ? "teal"
              : copyState === "failed"
                ? "red"
                : "blue"
          }
          leftSection={
            copyState === "copied" ? (
              <IconCheck size={16} />
            ) : (
              <IconCopy size={16} />
            )
          }
          onClick={handleCopyImage}
          loading={copyState === "copying"}
        >
          {copyState === "copied"
            ? "Copied"
            : copyState === "failed"
              ? "Copy Failed"
              : "Copy Image"}
        </Button>
      </Group>

      <Paper
        withBorder
        radius="xl"
        p="md"
        style={{
          background:
            "radial-gradient(circle at top left, rgba(59, 130, 246, 0.06), transparent 26%), #f8fafc",
        }}
      >
        <div
          style={{
            height: "72vh",
            overflow: "auto",
            borderRadius: 20,
            backgroundImage:
              "linear-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px), linear-gradient(90deg, rgba(148, 163, 184, 0.12) 1px, transparent 1px)",
            backgroundSize: `${GRID_SIZE}px ${GRID_SIZE}px`,
            backgroundColor: "#f8fafc",
          }}
        >
          <div
            ref={exportRef}
            style={{
              position: "relative",
              width: canvasWidth,
              height: canvasHeight,
            }}
          >
            {positionedSections.map((section) => (
              <div
                key={section.key}
                style={{
                  position: "absolute",
                  left: section.x,
                  top: section.y,
                  width: section.width,
                  height: section.height,
                  borderRadius: SECTION_BORDER_RADIUS,
                  border: `1px solid ${section.accent}44`,
                  background: `linear-gradient(180deg, ${section.surface} 0%, #ffffff 100%)`,
                  boxShadow:
                    "0 18px 42px rgba(15, 23, 42, 0.05), inset 0 1px 0 rgba(255,255,255,0.85)",
                }}
              />
            ))}

            <svg
              width={canvasWidth}
              height={canvasHeight}
              style={{ position: "absolute", inset: 0 }}
            >
              {routedRelations.map((relation) => {
                const relatedToHoveredModel =
                  hoveredModelName !== null &&
                  (relation.sourceModel === hoveredModelName ||
                    relation.targetModel === hoveredModelName);
                const highlightedBySearch =
                  deferredQuery.length > 0 &&
                  (matchingModels.has(relation.sourceModel) ||
                    matchingModels.has(relation.targetModel));
                const isActive = relation.id === hoveredRelationId;
                const isHighlighted =
                  isActive || relatedToHoveredModel || highlightedBySearch;
                const isDimmed =
                  (hoveredRelationId !== null ||
                    hoveredModelName !== null ||
                    deferredQuery.length > 0) &&
                  !isHighlighted;

                return (
                  <path
                    key={relation.id}
                    d={relation.path}
                    fill="none"
                    stroke={isActive ? "#111827" : "#475569"}
                    strokeWidth={isActive ? 3.2 : relatedToHoveredModel ? 2.5 : 1.5}
                    strokeDasharray={relation.optional ? "7 5" : undefined}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity={isDimmed ? 0.14 : isHighlighted ? 0.92 : 0.38}
                    pointerEvents="stroke"
                    onMouseEnter={() => {
                      setHoveredRelationId(relation.id);
                      setHoveredModelName(null);
                    }}
                    onMouseLeave={() => setHoveredRelationId(null)}
                  >
                    <title>
                      {`${relation.sourceModel}.${relation.sourceFields.join(", ")} -> ${relation.targetModel}.${relation.referenceFields.join(", ")}`}
                    </title>
                  </path>
                );
              })}

              {routedRelations.map((relation) => {
                const relatedToHoveredModel =
                  hoveredModelName !== null &&
                  (relation.sourceModel === hoveredModelName ||
                    relation.targetModel === hoveredModelName);
                const highlightedBySearch =
                  deferredQuery.length > 0 &&
                  (matchingModels.has(relation.sourceModel) ||
                    matchingModels.has(relation.targetModel));
                const isActive = relation.id === hoveredRelationId;
                const isHighlighted =
                  isActive || relatedToHoveredModel || highlightedBySearch;
                const isDimmed =
                  (hoveredRelationId !== null ||
                    hoveredModelName !== null ||
                    deferredQuery.length > 0) &&
                  !isHighlighted;
                const sourceLabel = getSourceCardinalityLabel(relation);
                const targetLabel = getTargetCardinalityLabel(relation);

                return (
                  <g
                    key={`${relation.id}:labels`}
                    opacity={isDimmed ? 0.18 : isHighlighted ? 1 : 0.5}
                    pointerEvents="none"
                  >
                    <rect
                      x={relation.sourceLabelPoint.x - getCardinalityWidth(sourceLabel) / 2}
                      y={relation.sourceLabelPoint.y - 10}
                      width={getCardinalityWidth(sourceLabel)}
                      height={20}
                      rx={999}
                      fill="#ffffff"
                      stroke="#cbd5e1"
                    />
                    <text
                      x={relation.sourceLabelPoint.x}
                      y={relation.sourceLabelPoint.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#334155"
                      style={{
                        fontFamily:
                          "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
                      }}
                    >
                      {sourceLabel}
                    </text>
                    <rect
                      x={relation.targetLabelPoint.x - getCardinalityWidth(targetLabel) / 2}
                      y={relation.targetLabelPoint.y - 10}
                      width={getCardinalityWidth(targetLabel)}
                      height={20}
                      rx={999}
                      fill="#ffffff"
                      stroke="#cbd5e1"
                    />
                    <text
                      x={relation.targetLabelPoint.x}
                      y={relation.targetLabelPoint.y + 4}
                      textAnchor="middle"
                      fontSize="11"
                      fontWeight="700"
                      fill="#334155"
                      style={{
                        fontFamily:
                          "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
                      }}
                    >
                      {targetLabel}
                    </text>
                  </g>
                );
              })}
            </svg>

            {positionedSections.map((section) => (
              <div
                key={`${section.key}:header`}
                style={{
                  position: "absolute",
                  left: section.x,
                  top: section.y + 18,
                  width: section.width - 40,
                  marginLeft: 20,
                  padding: "0",
                  textAlign: "left",
                  background: "transparent",
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 10,
                    padding: "8px 14px",
                    borderRadius: 999,
                    background: "#ffffff",
                    border: `1px solid ${section.accent}66`,
                    boxShadow: "0 8px 20px rgba(15, 23, 42, 0.08)",
                  }}
                >
                  <span
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 999,
                      background: section.accent,
                      flex: "0 0 auto",
                    }}
                  />
                  <Text fw={800} size="sm" c="dark">
                    {section.label}
                  </Text>
                  <Text size="xs" c="dimmed">
                    {section.models.length} tables
                  </Text>
                </div>
              </div>
            ))}

            {positionedModels.map((model) => {
            const matchesQuery =
              deferredQuery.length === 0 || matchingModels.has(model.name);
            const relationActive =
              hoveredRelationId !== null &&
              relationHighlight.has(model.name);
            const modelActive = hoveredModelName === model.name;
            const searchActive =
              deferredQuery.length > 0 && relationHighlight.has(model.name);
            const emphasized = modelActive || relationActive || searchActive;
            const dimmed =
              (hoveredRelationId !== null ||
                hoveredModelName !== null ||
                deferredQuery.length > 0) &&
              !emphasized &&
              !matchesQuery;

            return (
              <div
                key={model.name}
                onMouseEnter={() => {
                  setHoveredModelName(model.name);
                  setHoveredRelationId(null);
                }}
                onMouseLeave={() => setHoveredModelName(null)}
                style={{
                  position: "absolute",
                  left: model.x,
                  top: model.y,
                  width: model.width,
                  height: model.height,
                  borderRadius: 22,
                  overflow: "hidden",
                  border: `1px solid ${emphasized ? "#0f172a" : "#cbd5e1"}`,
                  background: "#ffffff",
                  boxShadow: emphasized
                    ? "0 18px 36px rgba(15, 23, 42, 0.14)"
                    : "0 10px 24px rgba(15, 23, 42, 0.06)",
                  opacity: dimmed ? 0.26 : 1,
                  transition:
                    "transform 120ms ease, box-shadow 120ms ease, opacity 120ms ease",
                  transform: emphasized ? "translateY(-2px)" : "translateY(0)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 12,
                    padding: "14px 16px 12px",
                    background:
                      "linear-gradient(180deg, #ffffff 0%, #f8fafc 100%)",
                    borderBottom: "1px solid #e2e8f0",
                  }}
                >
                  <Text fw={800} size="sm">
                    {model.name}
                  </Text>
                  <Badge variant="light" color="gray">
                    {model.fields.length}
                  </Badge>
                </div>

                <div
                  style={{
                    display: "grid",
                    gap: 8,
                    padding: "12px 14px 14px",
                  }}
                >
                  {model.fields.map((field) => (
                    <div
                      key={`${model.name}:${field.name}`}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "minmax(0, 1fr) auto",
                        alignItems: "center",
                        gap: 10,
                        minWidth: 0,
                        minHeight: FIELD_ROW_HEIGHT,
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          minWidth: 0,
                        }}
                      >
                        {field.isPrimaryKey ? (
                          <FieldPill
                            label="PK"
                            background="#dbeafe"
                            color="#1d4ed8"
                          />
                        ) : null}
                        {field.isForeignKey ? (
                          <FieldPill
                            label="FK"
                            background="#fef3c7"
                            color="#b45309"
                          />
                        ) : null}
                        {field.isUnique ? (
                          <FieldPill
                            label="UQ"
                            background="#dcfce7"
                            color="#15803d"
                          />
                        ) : null}
                        <Text
                          size="xs"
                          fw={600}
                          style={{
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                          }}
                        >
                          {field.name}
                        </Text>
                      </div>

                      <Text
                        component="code"
                        size="xs"
                        c="dimmed"
                        style={{
                          whiteSpace: "nowrap",
                          fontFamily:
                            "var(--font-geist-mono), ui-monospace, SFMono-Regular, Menlo, monospace",
                        }}
                      >
                        {field.type}
                      </Text>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
          </div>
        </div>
      </Paper>

      <Group gap="sm">
        <Badge variant="light" color="gray">
          Solid line: required relation
        </Badge>
        <Badge variant="light" color="gray">
          Dashed line: optional relation
        </Badge>
        <Badge variant="light" color="gray">
          Edge labels: source side `0..*` or `0..1`, target side `1` or `0..1`
        </Badge>
        <Badge variant="light" color="gray">
          Search highlights matching tables and fields
        </Badge>
      </Group>
    </Stack>
  );
}
