import type { RefObject } from "react";
import { Group, SimpleGrid, Text } from "@mantine/core";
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
  WfPill,
  WfSection,
  WfSplit,
  WfTable,
  WfPanel,
} from "./wireframe-primitives";

type AasWireframePreviewProps = {
  page: WireframePageDefinition;
  previewRef?: RefObject<HTMLDivElement | null>;
};

const AAS_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "finalized", label: "Finalized Queue" },
  { key: "completed", label: "Completed Archive" },
];

function getActiveNavKey(pageId: string) {
  if (pageId === "aas-dashboard") return "dashboard";
  if (pageId === "aas-finalized") return "finalized";
  if (pageId === "aas-completed") return "completed";
  return "dashboard";
}

function dashboardPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Operational Export Overview"
          subtitle="Track finalized workload, completed exports, and recent downstream activity."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Finalized Queue</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Completed Archive</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={4} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard label="Finalized" value="18" hint="Ready for export" />
          </WfAnnotated>
          <WfMetricCard label="Completed" value="126" hint="Operationally closed" />
          <WfMetricCard label="Exports" value="54" hint="Generated files" />
          <WfMetricCard label="Students Notified" value="17" hint="Latest batch" />
        </SimpleGrid>

        <WfSplit
          left={
            <WfAnnotated label="chart" side="left">
              <WfChart
                title="Export Volume"
                subtitle="Recent CSV and XLSX export activity."
                variant="line"
              />
            </WfAnnotated>
          }
          right={
            <WfSection title="Operational Summary" subtitle="Quick view of current export readiness.">
              <WfNotice title="Ready to Export" detail="12 finalized applications are available in the current operational queue." />
              <WfNotice title="Recent Batch" detail="Batch EXP-054 completed with 17 applications and student notifications." right={<WfPill>Done</WfPill>} />
              <WfNotice title="Re-export Requests" detail="2 completed records were reopened for downstream re-export handling." />
            </WfSection>
          }
        />

        <WfSection title="Recent Export Batches" subtitle="Most recent operational exports and their output files.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "batch", label: "Batch", width: "1fr" },
                { key: "scope", label: "Scope", width: "1.8fr" },
                { key: "format", label: "Format", width: "100px" },
                { key: "rows", label: "Rows", width: "90px" },
                { key: "status", label: "Status", width: "110px" },
                { key: "action", label: "Action", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">EXP-054</Text>, <Text key="2">17 finalized applications</Text>, <Text key="3">XLSX</Text>, <Text key="4">43</Text>, <WfPill key="5">Completed</WfPill>, <WfButton key="6">Open</WfButton>],
                [<Text fw={800} key="1">EXP-053</Text>, <Text key="2">8 completed re-exports</Text>, <Text key="3">CSV</Text>, <Text key="4">19</Text>, <WfPill key="5">Completed</WfPill>, <WfButton key="6">Open</WfButton>],
                [<Text fw={800} key="1">EXP-052</Text>, <Text key="2">12 finalized applications</Text>, <Text key="3">XLSX</Text>, <Text key="4">31</Text>, <WfPill key="5">Archived</WfPill>, <WfButton key="6">Open</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function finalizedPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Finalized Applications"
          subtitle="Prepare and export the applications that HOP has already finalized."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Preview Export</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Export Selected</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={3} spacing="md">
          <WfMetricCard label="Finalized" value="18" hint="Ready for export" />
          <WfMetricCard label="Selected" value="7" hint="Current export scope" />
          <WfMetricCard label="Approved Rows" value="24" hint="Rows in preview" />
        </SimpleGrid>

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search matrix no or student..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Faculty" value="All faculties" />
            </WfAnnotated>
            <WfField label="Session" value="2025/2026" />
            <WfField label="Export Scope" value="Selected set" />
          </SimpleGrid>
        </WfPanel>

        <WfSection title="Ready for Export" subtitle="Applications that can be converted into downstream CSV or XLSX output.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "student", label: "Student", width: "1.4fr" },
                { key: "programme", label: "Programme", width: "1.7fr" },
                { key: "approved", label: "Approved CH", width: "110px" },
                { key: "semester", label: "Placed Sem", width: "110px" },
                { key: "status", label: "Status", width: "120px" },
                { key: "action", label: "Action", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">Nur Hidayah</Text>, <Text key="2">BIS (Hons) Information Systems</Text>, <Text key="3">18</Text>, <Text key="4">Sem 4</Text>, <WfPill key="5">FINALIZED</WfPill>, <WfButton key="6">Select</WfButton>],
                [<Text fw={800} key="1">Adrian Lee</Text>, <Text key="2">BMC Strategic Communication</Text>, <Text key="3">12</Text>, <Text key="4">Sem 3</Text>, <WfPill key="5">FINALIZED</WfPill>, <WfButton key="6">Select</WfButton>],
                [<Text fw={800} key="1">Siti Nabila</Text>, <Text key="2">BBA Finance</Text>, <Text key="3">15</Text>, <Text key="4">Sem 4</Text>, <WfPill key="5">FINALIZED</WfPill>, <WfButton key="6">Select</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function completedPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Completed Archive"
          subtitle="View exported applications, reopen historical batches, and download prior output files."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Download File</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Re-export</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={3} spacing="md">
          <WfMetricCard label="Completed" value="126" hint="Operationally closed" />
          <WfMetricCard label="Re-exported" value="9" hint="Historical reruns" />
          <WfMetricCard label="Files Stored" value="54" hint="Export artifacts" />
        </SimpleGrid>

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search application or export batch..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Format" value="CSV + XLSX" />
            </WfAnnotated>
            <WfField label="Status" value="Completed only" />
            <WfField label="Date Range" value="Jan 2026 - Apr 2026" />
          </SimpleGrid>
        </WfPanel>

        <WfSection title="Export History" subtitle="Completed applications and their associated AAS-generated files.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "batch", label: "Batch", width: "1fr" },
                { key: "student", label: "Student", width: "1.3fr" },
                { key: "programme", label: "Programme", width: "1.7fr" },
                { key: "format", label: "Format", width: "100px" },
                { key: "completed", label: "Completed", width: "120px" },
                { key: "action", label: "Action", width: "100px" },
              ]}
              rows={[
                [<Text fw={800} key="1">EXP-054</Text>, <Text key="2">Nur Hidayah</Text>, <Text key="3">BIS (Hons) Information Systems</Text>, <Text key="4">XLSX</Text>, <Text key="5">06 Apr 2026</Text>, <WfButton key="6">Download</WfButton>],
                [<Text fw={800} key="1">EXP-053</Text>, <Text key="2">Adrian Lee</Text>, <Text key="3">BMC Strategic Communication</Text>, <Text key="4">CSV</Text>, <Text key="5">05 Apr 2026</Text>, <WfButton key="6">Download</WfButton>],
                [<Text fw={800} key="1">EXP-049</Text>, <Text key="2">Siti Nabila</Text>, <Text key="3">BBA Finance</Text>, <Text key="4">XLSX</Text>, <Text key="5">29 Mar 2026</Text>, <WfButton key="6">Re-export</WfButton>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function getAasPageState(pageId: string) {
  switch (pageId) {
    case "aas-dashboard":
      return dashboardPage();
    case "aas-finalized":
      return finalizedPage();
    case "aas-completed":
      return completedPage();
    default:
      return dashboardPage();
  }
}

export function AasWireframePreview({ page, previewRef }: AasWireframePreviewProps) {
  const state = getAasPageState(page.id);

  return (
    <WireframeCanvas
      canvasRef={previewRef}
      pageLabel={page.label}
      roleLabel="AAS"
      navItems={AAS_NAV_ITEMS}
      activeNavKey={getActiveNavKey(page.id)}
      canvasHeight={state.canvasHeight}
      workspaceLabel="Operational Scope"
      workspaceValue="Finalized Export Processing"
      quickNote="Seven finalized applications are selected for the next export batch and two completed records were re-exported this week."
      searchPlaceholder="Search exports, applications, batches"
      headerAnnotationLabel="navbar"
      sidebarAnnotationLabel="sidebar"
    >
      {state.content}
    </WireframeCanvas>
  );
}
