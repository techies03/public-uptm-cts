import type { RefObject } from "react";
import { Box, Group, SimpleGrid, Text } from "@mantine/core";
import type { WireframePageDefinition } from "../../lib/wireframe/types";
import {
  WireframeCanvas,
  WfAnnotated,
  WfButton,
  WfChart,
  WfField,
  WfMetricCard,
  WfNotice,
  WfPageTitle,
  WfPanel,
  WfPill,
  WfSection,
  WfSplit,
  WfTable,
} from "./wireframe-primitives";

type RpWireframePreviewProps = {
  page: WireframePageDefinition;
  previewRef?: RefObject<HTMLDivElement | null>;
};

const RP_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "queue", label: "Review Queue" },
  { key: "all", label: "All Reviews" },
  { key: "articulation", label: "Articulation" },
  { key: "reports", label: "Comparison Report" },
];

function getActiveNavKey(pageId: string) {
  if (pageId === "rp-dashboard") return "dashboard";
  if (pageId === "rp-review-queue" || pageId === "rp-application-review") return "queue";
  if (pageId === "rp-all-applications") return "all";
  if (pageId === "rp-articulation") return "articulation";
  if (pageId === "rp-comparison-report") return "reports";
  return "dashboard";
}

function dashboardPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Assigned Review Overview"
          subtitle="Track the shared review groups currently assigned to you and their comparison readiness."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Review Queue</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Open Comparison Report</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={4} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard label="Assigned Groups" value="24" hint="All shared review groups" />
          </WfAnnotated>
          <WfMetricCard label="Ready for Decision" value="11" hint="Can be reviewed now" />
          <WfMetricCard label="In Comparison" value="5" hint="Pipeline currently running" />
          <WfMetricCard label="Linked Cases" value="48" hint="Applications affected" />
        </SimpleGrid>

        <WfSplit
          left={
            <WfAnnotated label="chart" side="left">
              <WfChart
                title="Assignment Mix"
                subtitle="Pending, comparison, and resolved workload."
                variant="donut"
              />
            </WfAnnotated>
          }
          right={<WfChart title="Comparison Throughput" subtitle="Shared comparison runs over the last few weeks." variant="line" />}
        />

        <WfSplit
          left={
            <WfSection title="Evidence Readiness" subtitle="Source and target syllabus availability across your queue.">
              <SimpleGrid cols={3} spacing="md">
                <WfMetricCard label="Source Ready" value="18" />
                <WfMetricCard label="Target Ready" value="21" />
                <WfMetricCard label="Retry Needed" value="3" />
              </SimpleGrid>
              <WfNotice
                title="Shared Review Note"
                detail="One RP decision may still affect several linked CTA courses and articulation rows."
              />
            </WfSection>
          }
          right={
            <WfSection title="Recent Shared Groups" subtitle="Latest groups moved into RP evaluation scope.">
              <WfAnnotated label="table">
                <WfTable
                  columns={[
                    { key: "group", label: "Group", width: "1.4fr" },
                    { key: "context", label: "Context", width: "1.7fr" },
                    { key: "status", label: "Status", width: "120px" },
                    { key: "linked", label: "Linked", width: "100px" },
                  ]}
                  rows={[
                    [<Text fw={800} key="1">SRG-1023</Text>, <Text key="2">BCS Data Science / KPTM Cheras</Text>, <WfPill key="3">Pending</WfPill>, <Text key="4">4 cases</Text>],
                    [<Text fw={800} key="1">SRG-1021</Text>, <Text key="2">BBA Finance / KUPTM KL</Text>, <WfPill key="3">Running</WfPill>, <Text key="4">3 cases</Text>],
                    [<Text fw={800} key="1">SRG-1019</Text>, <Text key="2">BMC Strategic Comm. / KPTM Bangi</Text>, <WfPill key="3">Ready</WfPill>, <Text key="4">2 cases</Text>],
                  ]}
                />
              </WfAnnotated>
            </WfSection>
          }
        />
      </>
    ),
  };
}

function reviewQueuePage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Assigned Review Queue"
          subtitle="Review the shared groups currently waiting for comparison or final RP judgment."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>All Reviews</WfButton>
            </WfAnnotated>
          }
        />

        <SimpleGrid cols={3} spacing="md">
          <WfMetricCard label="RP Pending" value="14" hint="Awaiting RP decision" />
          <WfMetricCard label="Comparison Running" value="5" hint="Shared pipeline active" />
          <WfMetricCard label="Evidence Blocked" value="3" hint="Needs extraction retry or file" />
        </SimpleGrid>

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search review group or application..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Status" value="Pending + In Comparison" />
            </WfAnnotated>
            <WfField label="Programme" value="All programmes" />
            <WfField label="Evidence" value="Ready only" />
          </SimpleGrid>
        </WfPanel>

        <WfSection title="Assigned Shared Review Groups" subtitle="Each row may cover several linked CTA courses or articulation records.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "group", label: "Group", width: "1.1fr" },
                { key: "context", label: "Academic Context", width: "1.8fr" },
                { key: "evidence", label: "Evidence", width: "1.3fr" },
                { key: "status", label: "Status", width: "130px" },
                { key: "linked", label: "Linked Cases", width: "110px" },
                { key: "action", label: "Action", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">SRG-1023</Text>, <Text key="2">BCS Data Science / KPTM Cheras</Text>, <WfPill key="3">Source + Target Ready</WfPill>, <WfPill key="4">Pending</WfPill>, <Text key="5">4</Text>, <WfButton key="6">Open</WfButton>],
                [<Text fw={800} key="1">SRG-1021</Text>, <Text key="2">BBA Finance / KUPTM KL</Text>, <WfPill key="3">Run in progress</WfPill>, <WfPill key="4">Running</WfPill>, <Text key="5">3</Text>, <WfButton key="6">Open</WfButton>],
                [<Text fw={800} key="1">SRG-1018</Text>, <Text key="2">BIS / City University</Text>, <WfPill key="3">Retry source extraction</WfPill>, <WfPill key="4">Blocked</WfPill>, <Text key="5">2</Text>, <WfButton key="6">Open</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function allReviewsPage() {
  return {
    canvasHeight: 1020,
    content: (
      <>
        <WfPageTitle
          title="All Assigned Reviews"
          subtitle="Audit every review group assigned to you across pending, completed, and historical work."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>Back to Queue</WfButton>
            </WfAnnotated>
          }
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search by group, course, or programme..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Status" value="All statuses" />
            </WfAnnotated>
            <WfField label="Decision" value="Approved + Rejected + Pending" />
            <WfField label="Date Range" value="Mar 2026 - Apr 2026" />
          </SimpleGrid>
        </WfPanel>

        <WfSection title="Review History" subtitle="All shared review groups with linked case counts and latest activity.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "group", label: "Group", width: "1.1fr" },
                { key: "context", label: "Context", width: "2fr" },
                { key: "decision", label: "Decision", width: "120px" },
                { key: "status", label: "Status", width: "120px" },
                { key: "linked", label: "Linked", width: "90px" },
                { key: "updated", label: "Updated", width: "120px" },
              ]}
              rows={[
                [<Text fw={800} key="1">SRG-1023</Text>, <Text key="2">BCS Data Science / KPTM Cheras</Text>, <WfPill key="3">Pending</WfPill>, <WfPill key="4">Ready</WfPill>, <Text key="5">4</Text>, <Text key="6">06 Apr 2026</Text>],
                [<Text fw={800} key="1">SRG-1017</Text>, <Text key="2">BBA Finance / KUPTM KL</Text>, <WfPill key="3">Approved</WfPill>, <WfPill key="4">Done</WfPill>, <Text key="5">3</Text>, <Text key="6">04 Apr 2026</Text>],
                [<Text fw={800} key="1">SRG-1012</Text>, <Text key="2">BMC Strategic Comm. / KPTM Bangi</Text>, <WfPill key="3">Rejected</WfPill>, <WfPill key="4">Done</WfPill>, <Text key="5">2</Text>, <Text key="6">30 Mar 2026</Text>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function reviewDetailPage() {
  return {
    canvasHeight: 1200,
    content: (
      <>
        <Text size="sm" fw={700} c="#66665f">
          Review Queue / SRG-1023
        </Text>

        <WfSection title="Shared Review Group" subtitle="One decision here may propagate across several linked CTA courses and articulation rows.">
          <SimpleGrid cols={3} spacing="md">
            <WfAnnotated label="card" side="left">
              <WfNotice title="Group" detail="SRG-1023 • Pending RP decision" />
            </WfAnnotated>
            <WfNotice title="Target Course" detail="ITT325 Network Security • 3 CH" />
            <WfNotice title="Linked Scope" detail="4 CTA courses • 1 articulation row" />
          </SimpleGrid>
        </WfSection>

        <WfSplit
          left={
            <WfSection title="Representative Source Syllabus" subtitle="Shared source evidence used for the current review group.">
              <WfNotice
                title="Networks_and_Security.pdf"
                detail="Source extraction approved • Representative file selected"
                right={
                  <WfAnnotated label="button" side="top" block={false}>
                    <WfButton>Open Source</WfButton>
                  </WfAnnotated>
                }
              />
              <WfNotice
                title="Extraction Status"
                detail="Source preprocessing is complete and comparison-ready."
                right={<WfPill>Ready</WfPill>}
              />
            </WfSection>
          }
          right={
            <WfSection title="Target Syllabus" subtitle="Target-course baseline maintained by HOP.">
              <WfNotice
                title="ITT325_Target_Syllabus.pdf"
                detail="Approved target syllabus • Latest reviewed version"
                right={
                  <WfAnnotated label="button" side="top" block={false}>
                    <WfButton>Open Target</WfButton>
                  </WfAnnotated>
                }
              />
              <WfNotice
                title="Comparison Action"
                detail="You can run or review the staged comparison before submitting a decision."
                right={
                  <WfAnnotated label="button" side="top" block={false}>
                    <WfButton primary>Run Comparison</WfButton>
                  </WfAnnotated>
                }
              />
            </WfSection>
          }
        />

        <WfSection title="Comparison Stages" subtitle="Comparison telemetry and reviewable stage output for the current shared group.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "stage", label: "Stage", width: "1.3fr" },
                { key: "status", label: "Status", width: "120px" },
                { key: "summary", label: "Summary", width: "2.3fr" },
                { key: "artifact", label: "Artifact", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">STANDARDIZE_SOURCE</Text>, <WfPill key="2">Done</WfPill>, <Text key="3">Source units normalized for comparison input.</Text>, <WfButton key="4">View</WfButton>],
                [<Text fw={800} key="1">MAPPING</Text>, <WfPill key="2">Done</WfPill>, <Text key="3">Learning outcomes and topic overlaps mapped.</Text>, <WfButton key="4">View</WfButton>],
                [<Text fw={800} key="1">SUMMARY</Text>, <WfPill key="2">Ready</WfPill>, <Text key="3">Recommendation summary generated for RP judgment.</Text>, <WfButton key="4">View</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>

        <WfSection title="Shared Decision" subtitle="Apply one academic decision to all linked review members.">
          <Box style={{ maxWidth: 300 }}>
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search linked course or note..." search />
            </WfAnnotated>
          </Box>
          <SimpleGrid cols={3} spacing="md">
            <WfMetricCard label="Coverage" value="4 cases" hint="Linked CTA rows" />
            <WfMetricCard label="Suggested" value="Approve" hint="Comparison support result" />
            <WfMetricCard label="Confidence" value="82%" hint="Summary score only" />
          </SimpleGrid>
          <Group justify="space-between">
            <Text size="sm" fw={700} c="#66665f">
              Final RP judgment will update the shared review group, linked CTA courses, and any related articulation rows.
            </Text>
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Reject</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Approve</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function articulationPage() {
  return {
    canvasHeight: 1060,
    content: (
      <>
        <WfPageTitle
          title="Articulation Review"
          subtitle="Review articulation mappings that are currently tied to shared RP comparison work."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>Open Report</WfButton>
            </WfAnnotated>
          }
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search articulation or target course..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Status" value="Proposed + Review Pending" />
            </WfAnnotated>
            <WfField label="Institution" value="All institutions" />
            <WfField label="Session" value="2025/2026" />
          </SimpleGrid>
        </WfPanel>

        <SimpleGrid cols={3} spacing="md">
          <WfMetricCard label="Reviewable" value="19" hint="RP-visible articulation rows" />
          <WfMetricCard label="Shared Group Linked" value="11" hint="Currently assigned" />
          <WfMetricCard label="Resolved" value="8" hint="Decision already submitted" />
        </SimpleGrid>

        <WfSection title="Linked Articulation Items" subtitle="Items connected to shared review groups or report pages.">
          <SimpleGrid cols={2} spacing="md">
            <WfAnnotated label="card" side="left">
              <WfPanel muted>
                <Text fw={800}>MTH215 Discrete Structures</Text>
                <Text size="sm" fw={700} c="#66665f">
                  Source: MAT201 Discrete Mathematics • City University
                </Text>
                <Group gap="sm" mt="sm">
                  <WfPill>Proposed</WfPill>
                  <WfPill>SRG-1023</WfPill>
                </Group>
                <Box mt="md">
                  <WfButton primary>Open Comparison</WfButton>
                </Box>
              </WfPanel>
            </WfAnnotated>
            <WfAnnotated label="table">
              <WfTable
                columns={[
                  { key: "target", label: "Target", width: "1.5fr" },
                  { key: "institution", label: "Institution", width: "1.4fr" },
                  { key: "status", label: "Status", width: "120px" },
                  { key: "report", label: "Report", width: "100px" },
                ]}
                rows={[
                  [<Text fw={800} key="1">ITT325 Network Security</Text>, <Text key="2">KPTM Cheras</Text>, <WfPill key="3">Pending</WfPill>, <WfButton key="4">Open</WfButton>],
                  [<Text fw={800} key="1">ITT318 Software Project</Text>, <Text key="2">KUPTM KL</Text>, <WfPill key="3">Approved</WfPill>, <WfButton key="4">Open</WfButton>],
                ]}
              />
            </WfAnnotated>
          </SimpleGrid>
        </WfSection>
      </>
    ),
  };
}

function comparisonReportPage() {
  return {
    canvasHeight: 1140,
    content: (
      <>
        <WfPageTitle
          title="Comparison Report"
          subtitle="Read the staged comparison output before confirming a shared RP decision."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Back to Review</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Export Report</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={4} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard label="Review Group" value="SRG-1023" hint="Current shared scope" />
          </WfAnnotated>
          <WfMetricCard label="Recommendation" value="Approve" hint="Report summary output" />
          <WfMetricCard label="Coverage" value="82%" hint="Topic overlap estimate" />
          <WfMetricCard label="Linked Rows" value="4" hint="Affected review members" />
        </SimpleGrid>

        <WfSplit
          left={
            <WfAnnotated label="chart" side="left">
              <WfChart
                title="Stage Completion"
                subtitle="Comparison stages completed for the current run."
                variant="bars"
              />
            </WfAnnotated>
          }
          right={
            <WfSection title="Evidence Summary" subtitle="High-level narrative before detailed stage review.">
              <WfNotice title="Source Evidence" detail="Representative source syllabus covers the main target learning outcomes." />
              <WfNotice title="Target Evidence" detail="Approved target syllabus is fully extracted and comparison-ready." />
              <WfNotice title="Recommendation" detail="The report indicates sufficient overlap for a positive academic decision, pending RP judgment." right={<WfPill>Approve</WfPill>} />
            </WfSection>
          }
        />

        <WfSection title="Detailed Output" subtitle="Staged comparison summaries, scoring notes, and recommendation artifacts.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "stage", label: "Stage", width: "1.3fr" },
                { key: "artifact", label: "Artifact Type", width: "1.2fr" },
                { key: "summary", label: "Summary", width: "2.4fr" },
                { key: "view", label: "View", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">MAPPING</Text>, <Text key="2">JSON + Markdown</Text>, <Text key="3">Target topics aligned with representative source coverage.</Text>, <WfButton key="4">Open</WfButton>],
                [<Text fw={800} key="1">SCORING</Text>, <Text key="2">Summary Metrics</Text>, <Text key="3">Coverage and weighting results prepared for RP review.</Text>, <WfButton key="4">Open</WfButton>],
                [<Text fw={800} key="1">SUMMARY</Text>, <Text key="2">Narrative Recommendation</Text>, <Text key="3">Final textual recommendation used to support the RP decision.</Text>, <WfButton key="4">Open</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function getRpPageState(pageId: string) {
  switch (pageId) {
    case "rp-dashboard":
      return dashboardPage();
    case "rp-review-queue":
      return reviewQueuePage();
    case "rp-all-applications":
      return allReviewsPage();
    case "rp-application-review":
      return reviewDetailPage();
    case "rp-articulation":
      return articulationPage();
    case "rp-comparison-report":
      return comparisonReportPage();
    default:
      return dashboardPage();
  }
}

export function RpWireframePreview({ page, previewRef }: RpWireframePreviewProps) {
  const state = getRpPageState(page.id);

  return (
    <WireframeCanvas
      canvasRef={previewRef}
      pageLabel={page.label}
      roleLabel="RP"
      navItems={RP_NAV_ITEMS}
      activeNavKey={getActiveNavKey(page.id)}
      canvasHeight={state.canvasHeight}
      workspaceLabel="Assigned Scope"
      workspaceValue="Shared Review Group Evaluation"
      quickNote="Five comparison runs are active and two review groups are ready for a final RP decision."
      searchPlaceholder="Search groups, reports, syllabi"
      headerAnnotationLabel="navbar"
      sidebarAnnotationLabel="sidebar"
    >
      {state.content}
    </WireframeCanvas>
  );
}
