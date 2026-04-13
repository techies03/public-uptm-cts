import {
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PropsWithChildren,
  type ReactNode,
  type RefObject,
} from "react";
import { Box, Divider, Group, Paper, SimpleGrid, Stack, Text } from "@mantine/core";
import classes from "./wireframe-preview.module.css";

type NavItem = {
  key: string;
  label: string;
};

type AnnotationSide = "left" | "right" | "top" | "bottom";
type AnnotationAlign = "start" | "center" | "end";

function AnnotationNote({
  label,
  side,
  align = "center",
  outside = false,
  offset = 0,
}: {
  label: string;
  side: AnnotationSide;
  align?: AnnotationAlign;
  outside?: boolean;
  offset?: number;
}) {
  const style = {
    "--wf-annotation-shift": `${offset}px`,
  } as CSSProperties;

  const noteClasses = [
    classes.annotationNote,
    side === "left"
      ? classes.annotationNoteLeft
      : side === "right"
        ? classes.annotationNoteRight
        : side === "top"
          ? classes.annotationNoteTop
          : classes.annotationNoteBottom,
    side === "left" || side === "right"
      ? align === "start"
        ? classes.annotationNoteStart
        : align === "end"
          ? classes.annotationNoteEnd
          : classes.annotationNoteCenter
      : align === "start"
        ? classes.annotationNoteInlineStart
        : align === "end"
          ? classes.annotationNoteInlineEnd
          : classes.annotationNoteInlineCenter,
    outside
      ? side === "left"
        ? classes.annotationOutsideLeft
        : side === "right"
          ? classes.annotationOutsideRight
          : side === "top"
            ? classes.annotationOutsideTop
            : classes.annotationOutsideBottom
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Box aria-hidden="true" className={noteClasses} style={style}>
      {side === "left" ? (
        <>
          <span className={classes.annotationChip}>{label}</span>
          <span className={classes.annotationLine} />
          <span className={classes.annotationHeadRight} />
        </>
      ) : side === "right" ? (
        <>
          <span className={classes.annotationHeadLeft} />
          <span className={classes.annotationLine} />
          <span className={classes.annotationChip}>{label}</span>
        </>
      ) : side === "top" ? (
        <>
          <span className={classes.annotationChip}>{label}</span>
          <span className={classes.annotationLineVertical} />
          <span className={classes.annotationHeadDown} />
        </>
      ) : (
        <>
          <span className={classes.annotationHeadUp} />
          <span className={classes.annotationLineVertical} />
          <span className={classes.annotationChip}>{label}</span>
        </>
      )}
    </Box>
  );
}

export function WfAnnotated({
  label,
  side = "right",
  align = "center",
  block = true,
  outside = true,
  space = 138,
  offset = 0,
  children,
}: PropsWithChildren<{
  label: string;
  side?: AnnotationSide;
  align?: AnnotationAlign;
  block?: boolean;
  outside?: boolean;
  space?: number;
  offset?: number;
}>) {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [effectiveSide, setEffectiveSide] = useState<AnnotationSide>(side);

  useLayoutEffect(() => {
    if (side === "top" || side === "bottom") {
      return;
    }

    const wrapper = wrapperRef.current;
    if (!wrapper) {
      return;
    }

    const canvasShell = wrapper.closest(`.${classes.canvasShell}`);
    if (!(canvasShell instanceof HTMLElement)) {
      return;
    }

    const edgeClearance = 116;

    const updateSide = () => {
      const wrapperRect = wrapper.getBoundingClientRect();
      const canvasRect = canvasShell.getBoundingClientRect();
      const centerX = wrapperRect.left + wrapperRect.width / 2;
      const rightZoneThreshold = canvasRect.left + canvasRect.width * 0.62;
      const leftSpace = wrapperRect.left - canvasRect.left;
      const rightSpace = canvasRect.right - wrapperRect.right;

      const shouldUseVertical =
        centerX >= rightZoneThreshold ||
        (side === "right" && rightSpace < edgeClearance) ||
        (side === "left" && leftSpace < edgeClearance);

      setEffectiveSide(shouldUseVertical ? "top" : side);
    };

    updateSide();

    const resizeObserver =
      typeof ResizeObserver !== "undefined" ? new ResizeObserver(updateSide) : null;

    resizeObserver?.observe(wrapper);
    resizeObserver?.observe(canvasShell);
    window.addEventListener("resize", updateSide);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateSide);
    };
  }, [side]);

  const style = {
    "--wf-annotation-space": `${space}px`,
  } as CSSProperties;

  const wrapperClasses = [
    classes.annotated,
    block ? classes.annotatedBlock : classes.annotatedInline,
    !outside
      ? side === "left"
        ? classes.annotatedLeft
        : side === "right"
          ? classes.annotatedRight
          : null
      : null,
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <Box ref={wrapperRef} className={wrapperClasses} style={style}>
      {children}
      <AnnotationNote
        label={label}
        side={effectiveSide}
        align={align}
        outside={outside}
        offset={offset}
      />
    </Box>
  );
}

export function WireframeCanvas({
  canvasRef,
  pageLabel,
  roleLabel,
  navItems,
  activeNavKey,
  canvasHeight,
  workspaceLabel,
  workspaceValue,
  quickNote,
  searchPlaceholder,
  headerAnnotationLabel,
  sidebarAnnotationLabel,
  children,
}: PropsWithChildren<{
  canvasRef?: RefObject<HTMLDivElement | null>;
  pageLabel: string;
  roleLabel: string;
  navItems: NavItem[];
  activeNavKey: string;
  canvasHeight: number;
  workspaceLabel: string;
  workspaceValue: string;
  quickNote: string;
  searchPlaceholder: string;
  headerAnnotationLabel?: string;
  sidebarAnnotationLabel?: string;
}>) {
  const fallbackCanvasRef = useRef<HTMLDivElement | null>(null);
  const screenRef = useRef<HTMLDivElement | null>(null);
  const [resolvedCanvasHeight, setResolvedCanvasHeight] = useState(canvasHeight);
  const actualCanvasRef = canvasRef ?? fallbackCanvasRef;

  useLayoutEffect(() => {
    const screenElement = screenRef.current;

    if (!screenElement) {
      return;
    }

    const headerHeight = 78;
    const mainVerticalPadding = 56;
    const annotationBuffer = 28;

    const updateHeight = () => {
      const nextHeight = Math.max(
        canvasHeight,
        headerHeight +
          mainVerticalPadding +
          screenElement.scrollHeight +
          annotationBuffer,
      );

      setResolvedCanvasHeight((currentHeight) =>
        currentHeight === nextHeight ? currentHeight : nextHeight,
      );
    };

    updateHeight();

    const resizeObserver =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(updateHeight)
        : null;

    resizeObserver?.observe(screenElement);

    window.addEventListener("resize", updateHeight);

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", updateHeight);
    };
  }, [canvasHeight, pageLabel]);

  return (
    <Box className={classes.viewport}>
      <Box ref={actualCanvasRef} className={classes.canvas} style={{ height: resolvedCanvasHeight }}>
        <Box className={classes.canvasShell}>
          <Box className={classes.headerFrame}>
            <Box className={classes.header}>
              <Box className={classes.headerMain}>
                <Box className={classes.brandMark}>CTS</Box>
                <Box className={classes.headerCopy}>
                  <Text className={classes.headerEyebrow}>Credit Transfer System</Text>
                  <Text className={classes.headerTitle}>{pageLabel}</Text>
                </Box>
              </Box>

              <Box className={classes.headerActions}>
                <Box className={classes.search}>
                  <Box className={classes.searchIcon} />
                  <span>{searchPlaceholder}</span>
                </Box>
                <span className={classes.pill}>{roleLabel}</span>
                <Box className={classes.avatarBlock}>
                  <Text size="xs" fw={700} c="#66665f">
                    Hanis
                    <br />
                    {roleLabel}
                  </Text>
                  <Box className={classes.avatar}>H</Box>
                </Box>
              </Box>
            </Box>
            {headerAnnotationLabel ? (
              <AnnotationNote
                label={headerAnnotationLabel}
                side="right"
                align="center"
                outside
              />
            ) : null}
          </Box>

          <Box className={classes.sidebarFrame}>
            <Box className={classes.sidebar}>
              <Box className={classes.sidebarCard}>
                <Text className={classes.sidebarLabel}>{workspaceLabel}</Text>
                <Text className={classes.sidebarValue}>{workspaceValue}</Text>
                <Box mt={8}>
                  <span className={classes.pill}>2025/2026</span>
                </Box>
              </Box>

              <Text mt={18} size="xs" fw={800} c="#8d8d86" tt="uppercase">
                Navigation
              </Text>
              <Box className={classes.navList}>
                {navItems.map((item) => (
                  <Box
                    key={item.key}
                    className={`${classes.navButton} ${item.key === activeNavKey ? classes.navButtonActive : ""}`}
                  >
                    <Box className={classes.navIcon} />
                    <Text className={classes.navText}>{item.label}</Text>
                  </Box>
                ))}
              </Box>

              <Box mt={24} className={classes.sidebarCard}>
                <Text className={classes.sidebarLabel}>Quick Notes</Text>
                <Text className={classes.sidebarValue}>{quickNote}</Text>
                <Box mt={12} className={`${classes.button} ${classes.buttonPrimary}`}>
                  Export Reports
                </Box>
              </Box>
            </Box>
            {sidebarAnnotationLabel ? (
              <AnnotationNote
                label={sidebarAnnotationLabel}
                side="left"
                align="center"
                outside
              />
            ) : null}
          </Box>

          <Box className={classes.main}>
            <Box ref={screenRef} className={classes.screen}>
              {children}
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

export function WfPageTitle({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle: string;
  actions?: ReactNode;
}) {
  return (
    <Group justify="space-between" align="flex-start" wrap="nowrap">
      <Box>
        <Text className={classes.pageTitle}>{title}</Text>
        <Text className={classes.pageSubtitle}>{subtitle}</Text>
      </Box>
      {actions ? <Group gap="sm">{actions}</Group> : null}
    </Group>
  );
}

export function WfButton({
  children,
  primary = false,
}: PropsWithChildren<{ primary?: boolean }>) {
  return (
    <Box className={`${classes.button} ${primary ? classes.buttonPrimary : ""}`}>
      {children}
    </Box>
  );
}

export function WfPill({
  children,
}: PropsWithChildren) {
  return <span className={classes.pill}>{children}</span>;
}

export function WfField({
  label,
  value,
  search = false,
}: {
  label?: string;
  value: string;
  search?: boolean;
}) {
  return (
    <Box className={classes.fieldWrap}>
      {label ? <Text className={classes.fieldLabel}>{label}</Text> : null}
      <Box className={search ? classes.searchField : classes.field}>
        {search ? <Box className={classes.searchIcon} /> : null}
        <span>{value}</span>
        {!search ? <Box className={classes.fieldArrow} /> : null}
      </Box>
    </Box>
  );
}

export function WfMetricCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <Box className={classes.metricCard}>
      <Text className={classes.metricLabel}>{label}</Text>
      <Text className={classes.metricValue}>{value}</Text>
      {hint ? <Text className={classes.metricHint}>{hint}</Text> : null}
    </Box>
  );
}

export function WfPanel({
  children,
  muted = false,
  p = 18,
}: PropsWithChildren<{ muted?: boolean; p?: number }>) {
  return (
    <Paper
      withBorder
      radius={20}
      p={p}
      className={muted ? classes.panelMuted : classes.panel}
    >
      {children}
    </Paper>
  );
}

export function WfNotice({
  title,
  detail,
  right,
}: {
  title: string;
  detail: string;
  right?: ReactNode;
}) {
  return (
    <Box className={classes.panelMuted} p={18}>
      <Group justify="space-between" align="center" wrap="nowrap">
        <Box>
          <Text fw={800} size="sm">
            {title}
          </Text>
          <Text className={classes.mutedText}>{detail}</Text>
        </Box>
        {right}
      </Group>
    </Box>
  );
}

export function WfChart({
  title,
  subtitle,
  variant = "line",
}: {
  title: string;
  subtitle: string;
  variant?: "line" | "bars" | "donut";
}) {
  return (
    <Box className={classes.placeholderChart}>
      <Text fw={800} size="sm">
        {title}
      </Text>
      <Text className={classes.mutedText}>{subtitle}</Text>
      <Box className={classes.chartBody}>
        {variant === "donut" ? (
          <Box
            style={{
              position: "absolute",
              inset: 22,
              display: "grid",
              gridTemplateColumns: "170px 1fr",
              alignItems: "center",
              gap: 18,
            }}
          >
            <Box
              style={{
                width: 116,
                height: 116,
                borderRadius: "50%",
                border: "16px solid #d6d6cf",
                borderTopColor: "#111111",
                borderRightColor: "#111111",
                display: "grid",
                placeItems: "center",
                background: "#fff",
              }}
            >
              <Text fw={900}>128</Text>
            </Box>
            <Stack gap={10}>
              {["Pending review", "Approved", "Awaiting upload"].map((item, index) => (
                <Group key={item} gap={8}>
                  <Box
                    style={{
                      width: 14,
                      height: 14,
                      borderRadius: 4,
                      background: index === 0 ? "#111111" : "#ecece7",
                      border: "1px solid #d6d6cf",
                    }}
                  />
                  <Text size="sm" fw={700}>
                    {item}
                  </Text>
                </Group>
              ))}
            </Stack>
          </Box>
        ) : null}

        {variant === "line" ? (
          <svg
            viewBox="0 0 360 140"
            style={{ position: "absolute", inset: 18, width: "calc(100% - 36px)", height: "calc(100% - 36px)" }}
          >
            <line x1="10" y1="120" x2="350" y2="120" stroke="#a8a8a1" strokeWidth="1.5" />
            <line x1="10" y1="10" x2="10" y2="120" stroke="#a8a8a1" strokeWidth="1.5" />
            <polyline
              points="18,100 70,90 122,68 174,76 226,44 278,56 332,38"
              fill="none"
              stroke="#111111"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <polyline
              points="18,108 70,100 122,90 174,94 226,76 278,84 332,78"
              fill="none"
              stroke="#76766f"
              strokeWidth="2"
              strokeDasharray="7 6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ) : null}

        {variant === "bars" ? (
          <svg
            viewBox="0 0 360 140"
            style={{ position: "absolute", inset: 18, width: "calc(100% - 36px)", height: "calc(100% - 36px)" }}
          >
            <line x1="10" y1="120" x2="350" y2="120" stroke="#a8a8a1" strokeWidth="1.5" />
            {[0, 1, 2, 3, 4].map((index) => (
              <rect
                key={index}
                x={30 + index * 58}
                y={[70, 38, 58, 22, 46][index]}
                width="32"
                height={[50, 82, 62, 98, 74][index]}
                rx="10"
                fill={index === 3 ? "#111111" : "#ecece7"}
                stroke="#d6d6cf"
              />
            ))}
          </svg>
        ) : null}
      </Box>
    </Box>
  );
}

export function WfTable({
  columns,
  rows,
}: {
  columns: { key: string; label: string; width: string }[];
  rows: ReactNode[][];
}) {
  const template = columns.map((column) => column.width).join(" ");

  return (
    <Box className={classes.tableCard}>
      <Box className={classes.tableHeader} style={{ gridTemplateColumns: template }}>
        {columns.map((column) => (
          <Text key={column.key} size="xs" fw={800} c="#66665f">
            {column.label}
          </Text>
        ))}
      </Box>
      {rows.map((row, index) => (
        <Box key={index} className={classes.tableRow} style={{ gridTemplateColumns: template }}>
          {row.map((cell, cellIndex) => (
            <Box key={cellIndex}>{cell}</Box>
          ))}
        </Box>
      ))}
    </Box>
  );
}

export function WfSplit({
  left,
  right,
}: {
  left: ReactNode;
  right: ReactNode;
}) {
  return (
    <SimpleGrid cols={2} spacing="md">
      <Box>{left}</Box>
      <Box>{right}</Box>
    </SimpleGrid>
  );
}

export function WfListItem({
  title,
  detail,
  right,
}: {
  title: string;
  detail: string;
  right?: ReactNode;
}) {
  return (
    <Box className={classes.listCard}>
      <Group justify="space-between" align="center" wrap="nowrap">
        <Box>
          <Text className={classes.strongText}>{title}</Text>
          <Text className={classes.mutedText}>{detail}</Text>
        </Box>
        {right}
      </Group>
    </Box>
  );
}

export function WfStepper({ activeIndex }: { activeIndex: number }) {
  const steps = ["Profile", "Transcript", "Mapping", "Syllabus"];

  return (
    <Box className={classes.stepper}>
      {steps.map((step, index) => (
        <Group key={step} gap={10} wrap="nowrap">
          <Box
            className={`${classes.stepDot} ${index === activeIndex ? classes.stepDotActive : ""}`}
          >
            {index + 1}
          </Box>
          <Text fw={800} size="sm">
            {step}
          </Text>
          {index < steps.length - 1 ? <Box className={classes.stepLine} /> : null}
        </Group>
      ))}
    </Box>
  );
}

export function WfSection({
  title,
  subtitle,
  right,
  children,
}: PropsWithChildren<{
  title: string;
  subtitle: string;
  right?: ReactNode;
}>) {
  return (
    <WfPanel>
      <Group justify="space-between" align="flex-start" wrap="nowrap">
        <Box>
          <Text fw={800} size="sm">
            {title}
          </Text>
          <Text className={classes.mutedText}>{subtitle}</Text>
        </Box>
        {right}
      </Group>
      <Divider my="md" color="#ecece7" />
      <Stack gap="md">{children}</Stack>
    </WfPanel>
  );
}
