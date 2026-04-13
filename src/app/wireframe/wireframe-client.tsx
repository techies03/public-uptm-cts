"use client";

import { useMemo, useRef, useState } from "react";
import { toBlob, toSvg } from "html-to-image";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Card,
  Code,
  Group,
  Paper,
  Stack,
  Tabs,
  Text,
  Title,
  Tooltip,
} from "@mantine/core";
import { notifications } from "@mantine/notifications";
import {
  IconCheck,
  IconCopy,
  IconDownload,
  IconRoute,
  IconSparkles,
} from "@tabler/icons-react";
import { AasWireframePreview } from "@/components/wireframe/aas-wireframe-preview";
import { HopWireframePreview } from "@/components/wireframe/hop-wireframe-preview";
import { RpWireframePreview } from "@/components/wireframe/rp-wireframe-preview";
import { StudentWireframePreview } from "@/components/wireframe/student-wireframe-preview";
import {
  getWireframeHref,
  getWireframeLibraryFromPageId,
  getWireframePageById,
  WIREFRAME_LIBRARIES,
} from "@/lib/wireframe/catalog";
import type { WireframeLibraryId } from "@/lib/wireframe/catalog";

type WireframeClientProps = {
  initialPageId: string;
};

const PUBLIC_WIREFRAME_COLORS = {
  surface: "#ffffff",
  borderLight: "#dcdcd5",
  text: "#171717",
  textMuted: "#66665f",
};

function downloadDataUrl(fileName: string, dataUrl: string) {
  const anchor = document.createElement("a");
  anchor.href = dataUrl;
  anchor.download = fileName;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
}

const PAGE_EXPLANATIONS: Record<
  string,
  { shortName: string; explanation: string }
> = {
  "student-dashboard": {
    shortName: "Dashboard",
    explanation:
      "It shows the student's active draft shortcut, application counts, and current status signals in one place so the student can quickly understand where each credit transfer application stands. This is the page they use to decide whether to continue a draft, check a pending submission, or return to the applications list for more detail.",
  },
  "cta-step-1": {
    shortName: "Profile Setup",
    explanation:
      "It shows the student identity fields and academic context needed to start the application, including the source institution, source programme, target programme, and session. Students use this page to save the application-level details that later control transcript extraction, articulation matching, and the overall review context.",
  },
  "cta-step-2": {
    shortName: "Transcript Upload",
    explanation:
      "It shows the transcript upload area, uploaded file state, and extracted course list so the student can turn a transcript PDF into structured CTA course records. Students use this page to confirm that extraction worked properly before moving on to matching and eligibility review.",
  },
  "cta-step-3": {
    shortName: "Course Review",
    explanation:
      "It shows the matched course results and eligibility outcomes after extraction, including what was automatically approved, what still needs evidence, and what is not eligible for transfer. Students use this page to review the system's decisions before they either submit directly or continue to the syllabus stage.",
  },
  "cta-step-4": {
    shortName: "Syllabus Upload",
    explanation:
      "It shows only the courses that still need supporting evidence, along with the upload actions or follow-up states available for each one. Students use this page to resolve flagged courses by uploading syllabi, marking deferred uploads, or indicating that a shared or unavailable syllabus state applies.",
  },
  "student-applications": {
    shortName: "My Applications",
    explanation:
      "It shows the student's saved and submitted applications with status, timing, and progress cues across the CTA lifecycle. Students use this page to continue drafts, monitor pending reviews, reopen older applications, and keep track of how far each record has moved through the workflow.",
  },
  "student-articulation": {
    shortName: "Articulation",
    explanation:
      "It shows existing articulation mappings with the filters needed to narrow them by programme, institution, or session. Students use this page to understand likely source-to-target course equivalents before submitting or while checking how their transferred courses may be interpreted.",
  },
  "hop-dashboard": {
    shortName: "Dashboard",
    explanation:
      "It shows HOP workload counts, approval trends, and faculty-level summaries so academic leads can see the current state of transfer activity at a glance. HOP uses this page to assess queue pressure, review performance patterns, and decide where detailed review attention is needed next.",
  },
  "hop-review-queue": {
    shortName: "Review Queue",
    explanation:
      "It shows the applications currently waiting for HOP action, separated into flagged and standard review flows with queue-level filters and status indicators. HOP uses this page to triage cases, focus on the most urgent applications, and move the next set of review decisions forward.",
  },
  "hop-all-applications": {
    shortName: "All Applications",
    explanation:
      "It shows the full filtered list of submitted applications across the wider workflow, not just the cases that are immediately in queue. HOP uses this page to audit statuses, trace recent updates, and inspect applications that may fall outside the active review window but still matter operationally.",
  },
  "hop-application-review": {
    shortName: "Application Review",
    explanation:
      "It shows one application's metadata, transcript references, flagged review items, and course-level decisions in a single academic review workspace. HOP uses this page to request more evidence, assign RP where needed, adjust review decisions, and prepare the final academic outcome for the application.",
  },
  "hop-articulation": {
    shortName: "Articulation",
    explanation:
      "It shows the articulation repository together with the controls used to create, copy, import, and manage mapping rules across programmes and sessions. HOP uses this page to maintain approved and proposed rules that later drive student-side matching and automatic recommendation outcomes.",
  },
  "hop-syllabus": {
    shortName: "Syllabus Repository",
    explanation:
      "It shows the target syllabus inventory, upload coverage, and extraction state for the files used as academic comparison baselines. HOP uses this page to keep the syllabus repository complete and usable so RP and review workflows can rely on consistent target-course evidence.",
  },
  "hop-reports": {
    shortName: "Reports & Analytics",
    explanation:
      "It shows aggregated counts, charts, and operational patterns across the credit transfer workflow, including queue movement, approval trends, and institutional volume. HOP uses this page to monitor performance over time and to understand where workload, bottlenecks, or unusual patterns are emerging.",
  },
  "hop-export-center": {
    shortName: "Export Center",
    explanation:
      "It shows the filtered datasets available for download, including application, course, review, and syllabus-related records. HOP uses this page when operational data needs to be exported into CSV or XLSX for reporting, checking, or downstream administrative handling.",
  },
  "hop-registry-programmes": {
    shortName: "Programmes",
    explanation:
      "It shows UPTM and external programme records together with the core academic registry fields tied to transfer policy and institutional context. HOP uses this page to maintain programme master data that supports onboarding choices, articulation scoping, and reporting joins across the system.",
  },
  "rp-dashboard": {
    shortName: "Dashboard",
    explanation:
      "It shows the RP's assigned shared review workload, comparison readiness, and recent group activity so the evaluator can see which review units are ready for judgment and which ones still depend on comparison progress or evidence preparation.",
  },
  "rp-review-queue": {
    shortName: "Review Queue",
    explanation:
      "It shows the shared review groups currently assigned to the RP, including pending, in-comparison, and evidence-blocked work, so the RP can decide which group to open next and which cases are already ready for a final academic decision.",
  },
  "rp-all-applications": {
    shortName: "All Reviews",
    explanation:
      "It shows the full audit list of review groups assigned to the RP across active and historical work so the RP can trace older decisions, inspect linked case volume, and revisit completed or in-progress evaluation records.",
  },
  "rp-application-review": {
    shortName: "Review Detail",
    explanation:
      "It shows one shared review group's source syllabus, target syllabus, comparison status, and linked review scope so the RP can study the evidence, run or inspect comparison output, and submit a decision that may propagate across multiple CTA courses and articulation rows.",
  },
  "rp-articulation": {
    shortName: "Articulation",
    explanation:
      "It shows reviewable articulation mappings that are tied to shared comparison work so the RP can inspect which articulation rows are affected by the same evidence set and move into the relevant comparison or report view when needed.",
  },
  "rp-comparison-report": {
    shortName: "Comparison Report",
    explanation:
      "It shows the staged comparison output, scoring summary, and recommendation narrative for a shared review group so the RP can examine how the system reached its support result before deciding whether to approve or reject the linked academic outcome.",
  },
  "aas-dashboard": {
    shortName: "Dashboard",
    explanation:
      "It shows AAS export workload, completed totals, and recent batch activity so the operations team can see which finalized applications are ready for export and how much downstream completion work has already been processed.",
  },
  "aas-finalized": {
    shortName: "Finalized Queue",
    explanation:
      "It shows the applications that HOP has already finalized but AAS has not yet exported so the operations team can filter the queue, choose export scope, and generate the next CSV or XLSX batch for downstream handling.",
  },
  "aas-completed": {
    shortName: "Completed Archive",
    explanation:
      "It shows previously exported applications together with their output history so AAS can download past files, review completed operational work, and run re-export actions without changing the academic decision state.",
  },
};

function getPageExplanation(pageId: string, fallbackLabel: string) {
  return (
    PAGE_EXPLANATIONS[pageId] ?? {
      shortName: fallbackLabel,
      explanation:
        "It shows the main workflow content for this screen so the user can continue the credit transfer process from the correct stage.",
    }
  );
}

export default function WireframeClient({
  initialPageId,
}: WireframeClientProps) {
  const router = useRouter();
  const colors = PUBLIC_WIREFRAME_COLORS;
  const previewRef = useRef<HTMLDivElement | null>(null);
  const [copyState, setCopyState] = useState<"idle" | "copying" | "copied">(
    "idle",
  );

  const selectedPage = useMemo(
    () =>
      getWireframePageById(initialPageId) ?? WIREFRAME_LIBRARIES.student.pages[0],
    [initialPageId],
  );
  const selectedLibrary = useMemo<WireframeLibraryId>(
    () => getWireframeLibraryFromPageId(selectedPage.id),
    [selectedPage.id],
  );
  const selectedLibraryMeta = WIREFRAME_LIBRARIES[selectedLibrary];
  const wireframeHref = getWireframeHref(selectedPage);
  const pageExplanation = getPageExplanation(selectedPage.id, selectedPage.label);

  const handlePageChange = (pageId: string | null) => {
    if (!pageId || pageId === selectedPage.id) {
      return;
    }

    const nextPage = getWireframePageById(pageId);

    if (!nextPage) {
      return;
    }

    router.push(getWireframeHref(nextPage), { scroll: false });
  };

  const handleLibraryChange = (libraryId: string | null) => {
    if (
      !libraryId ||
      !Object.prototype.hasOwnProperty.call(WIREFRAME_LIBRARIES, libraryId)
    ) {
      return;
    }

    const nextLibrary = libraryId as WireframeLibraryId;

    if (nextLibrary === selectedLibrary) {
      return;
    }

    const nextPage = WIREFRAME_LIBRARIES[nextLibrary].pages[0];

    if (!nextPage) {
      return;
    }

    router.push(getWireframeHref(nextPage), { scroll: false });
  };

  const handleDownload = async () => {
    if (!previewRef.current) {
      notifications.show({
        title: "Download failed",
        message: "The wireframe preview is not ready yet.",
        color: "red",
      });
      return;
    }

    try {
      const fileName = `${selectedPage.downloadSlug}-wireframe.svg`;
      const svgDataUrl = await toSvg(previewRef.current, {
        backgroundColor: "#ffffff",
        cacheBust: true,
      });

      downloadDataUrl(fileName, svgDataUrl);

      notifications.show({
        title: "Wireframe downloaded",
        message: `${fileName} has been exported.`,
        color: "green",
      });
    } catch (error) {
      notifications.show({
        title: "Download failed",
        message:
          error instanceof Error
            ? error.message
            : "The wireframe export could not be generated.",
        color: "red",
      });
    }
  };

  const handleCopyImage = async () => {
    if (!previewRef.current) {
      notifications.show({
        title: "Copy failed",
        message: "The wireframe preview is not ready yet.",
        color: "red",
      });
      return;
    }

    if (
      typeof ClipboardItem === "undefined" ||
      !navigator.clipboard ||
      !navigator.clipboard.write
    ) {
      notifications.show({
        title: "Copy unavailable",
        message: "This browser cannot copy images to the clipboard.",
        color: "red",
      });
      return;
    }

    try {
      setCopyState("copying");

      const blob = await toBlob(previewRef.current, {
        backgroundColor: "#ffffff",
        cacheBust: true,
        pixelRatio: 2,
      });

      if (!blob) {
        throw new Error("Unable to convert the wireframe into an image.");
      }

      await navigator.clipboard.write([
        new ClipboardItem({
          [blob.type]: blob,
        }),
      ]);

      setCopyState("copied");
      window.setTimeout(() => {
        setCopyState((current) => (current === "copied" ? "idle" : current));
      }, 2000);

      notifications.show({
        title: "Wireframe copied",
        message: "The current wireframe image is now on your clipboard.",
        color: "green",
      });
    } catch (error) {
      setCopyState("idle");
      notifications.show({
        title: "Copy failed",
        message:
          error instanceof Error
            ? error.message
            : "The wireframe image could not be copied.",
        color: "red",
      });
    }
  };

  return (
    <Stack gap="lg">
      <Alert
        variant="light"
        color="gray"
        icon={<IconSparkles size={16} />}
        radius="md"
      >
        This public workspace serves manual HTML wireframes with annotation
        overlays. Each student, HOP, RP, and AAS screen has its own route-backed
        wireframe endpoint.
      </Alert>

      <Paper
        withBorder
        radius="lg"
        p="lg"
        style={{
          borderColor: colors.borderLight,
          backgroundColor: colors.surface,
        }}
      >
        <Stack gap="md">
          <Group justify="space-between" align="flex-start" gap="md">
            <Box style={{ flex: 1 }}>
              <Group gap="xs" mb={8}>
                <Badge variant="light" color="gray" radius="xl">
                  {selectedLibraryMeta.badge}
                </Badge>
                <Badge variant="outline" color="gray" radius="xl">
                  /wireframe
                </Badge>
              </Group>
              <Title order={3} c={colors.text}>
                {selectedLibraryMeta.title}
              </Title>
              <Text size="sm" c={colors.textMuted} mt={6}>
                {selectedLibraryMeta.description}
              </Text>
            </Box>

            <Group gap="sm">
              <Tooltip
                label={copyState === "copied" ? "Image copied" : "Copy image"}
                withArrow
              >
                <Button
                  variant={copyState === "copied" ? "filled" : "default"}
                  color="dark"
                  leftSection={
                    copyState === "copied" ? (
                      <IconCheck size={16} />
                    ) : (
                      <IconCopy size={16} />
                    )
                  }
                  loading={copyState === "copying"}
                  onClick={() => void handleCopyImage()}
                >
                  {copyState === "copied" ? "Image Copied" : "Copy Image"}
                </Button>
              </Tooltip>

              <Button
                variant="filled"
                color="dark"
                leftSection={<IconDownload size={16} />}
                onClick={() => void handleDownload()}
              >
                Download SVG
              </Button>
            </Group>
          </Group>

          <Tabs value={selectedLibrary} onChange={handleLibraryChange} color="dark">
            <Tabs.List>
              <Tabs.Tab value="student">Student</Tabs.Tab>
              <Tabs.Tab value="hop">HOP</Tabs.Tab>
              <Tabs.Tab value="rp">RP</Tabs.Tab>
              <Tabs.Tab value="aas">AAS</Tabs.Tab>
            </Tabs.List>
          </Tabs>

          <Tabs value={selectedPage.id} onChange={handlePageChange} color="dark">
            <Box style={{ overflowX: "auto" }}>
              <Tabs.List style={{ flexWrap: "nowrap" }}>
                {selectedLibraryMeta.pages.map((page) => (
                  <Tabs.Tab key={page.id} value={page.id}>
                    {page.label}
                  </Tabs.Tab>
                ))}
              </Tabs.List>
            </Box>
          </Tabs>

          <Group gap="sm" wrap="wrap">
            <Badge
              variant="light"
              color="gray"
              radius="sm"
              leftSection={<IconRoute size={14} />}
            >
              Endpoint
            </Badge>
            <Code>{selectedPage.endpoint}</Code>
            <Badge variant="light" color="gray" radius="sm">
              Wireframe URL
            </Badge>
            <Code>{wireframeHref}</Code>
          </Group>
        </Stack>
      </Paper>

      <Card
        withBorder
        radius="lg"
        p="md"
        style={{ borderColor: colors.borderLight, backgroundColor: "#f5f5f1" }}
      >
        <Box
          style={{
            border: `1px solid ${colors.borderLight}`,
            borderRadius: 12,
            overflow: "hidden",
            backgroundColor: "#ffffff",
          }}
        >
          {selectedLibrary === "student" ? (
            <StudentWireframePreview page={selectedPage} previewRef={previewRef} />
          ) : null}
          {selectedLibrary === "hop" ? (
            <HopWireframePreview page={selectedPage} previewRef={previewRef} />
          ) : null}
          {selectedLibrary === "rp" ? (
            <RpWireframePreview page={selectedPage} previewRef={previewRef} />
          ) : null}
          {selectedLibrary === "aas" ? (
            <AasWireframePreview page={selectedPage} previewRef={previewRef} />
          ) : null}
        </Box>
      </Card>

      <Card
        withBorder
        radius="lg"
        p="lg"
        style={{ borderColor: colors.borderLight }}
      >
        <Stack gap="sm">
          <Text fw={700} c={colors.text}>
            {pageExplanation.shortName}
          </Text>
          <Text size="sm" c={colors.textMuted}>
            {pageExplanation.explanation}
          </Text>
        </Stack>
      </Card>
    </Stack>
  );
}
