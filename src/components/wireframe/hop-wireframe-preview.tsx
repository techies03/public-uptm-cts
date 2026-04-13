import type { RefObject } from "react";
import { Box, Divider, Group, SimpleGrid, Text } from "@mantine/core";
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

type HopWireframePreviewProps = {
  page: WireframePageDefinition;
  previewRef?: RefObject<HTMLDivElement | null>;
};

const HOP_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "queue", label: "Review Queue" },
  { key: "all", label: "All Applications" },
  { key: "articulation", label: "Articulation" },
  { key: "syllabus", label: "Syllabus" },
  { key: "reports", label: "Reports" },
  { key: "registry", label: "Registry" },
];

function getActiveNavKey(pageId: string) {
  if (pageId === "hop-dashboard") return "dashboard";
  if (pageId === "hop-review-queue") return "queue";
  if (pageId === "hop-all-applications") return "all";
  if (pageId === "hop-application-review") return "queue";
  if (pageId === "hop-articulation") return "articulation";
  if (pageId === "hop-syllabus") return "syllabus";
  if (pageId === "hop-reports" || pageId === "hop-export-center")
    return "reports";
  if (pageId === "hop-registry-programmes") return "registry";
  return "dashboard";
}

function dashboardPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="Executive Overview"
          subtitle="Dean-friendly view of application volume, approvals, and faculty-level trends."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Review Queue</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Detailed Reports</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="dropdown">
              <WfField label="Session" value="2025/2026" />
            </WfAnnotated>
            <WfField label="Faculty" value="All faculties" />
            <WfField label="Programme" value="All programmes" />
            <WfField label="Date Range" value="Jan 2026 - Apr 2026" />
          </SimpleGrid>
        </WfPanel>

        <SimpleGrid cols={4} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard
              label="Received"
              value="182"
              hint="Total filtered applications"
            />
          </WfAnnotated>
          <WfMetricCard
            label="In Review"
            value="64"
            hint="Still moving through workflow"
          />
          <WfMetricCard
            label="Approved"
            value="96"
            hint="Finalized or completed"
          />
          <WfMetricCard
            label="Approved CH"
            value="238"
            hint="Approved credit hours"
          />
        </SimpleGrid>

        <WfSplit
          left={
            <WfAnnotated label="chart" side="left">
              <WfChart
                title="Application Mix"
                subtitle="Status buckets in the current filter set."
                variant="donut"
              />
            </WfAnnotated>
          }
          right={
            <WfChart
              title="Monthly Trend"
              subtitle="Received versus approved over time."
              variant="line"
            />
          }
        />

        <WfSplit
          left={
            <WfChart
              title="Faculty Comparison"
              subtitle="Received and approved volume by faculty."
              variant="bars"
            />
          }
          right={
            <WfSection
              title="Faculty Summary"
              subtitle="Top faculties contributing application volume."
            >
              <WfAnnotated label="table">
                <WfTable
                  columns={[
                    { key: "faculty", label: "Faculty", width: "1.8fr" },
                    { key: "received", label: "Received", width: "100px" },
                    { key: "review", label: "In Review", width: "100px" },
                    { key: "approved", label: "Approved", width: "100px" },
                  ]}
                  rows={[
                    [
                      <Text fw={800} key="1">
                        Computing
                      </Text>,
                      <Text key="2">52</Text>,
                      <Text key="3">18</Text>,
                      <Text key="4">30</Text>,
                    ],
                    [
                      <Text fw={800} key="1">
                        Business
                      </Text>,
                      <Text key="2">44</Text>,
                      <Text key="3">14</Text>,
                      <Text key="4">23</Text>,
                    ],
                    [
                      <Text fw={800} key="1">
                        Communication
                      </Text>,
                      <Text key="2">28</Text>,
                      <Text key="3">9</Text>,
                      <Text key="4">16</Text>,
                    ],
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
          title="Review Queue"
          subtitle="Manage credit transfer applications entering HOP attention."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>All Applications</WfButton>
            </WfAnnotated>
          }
        />

        <SimpleGrid cols={3} spacing="md">
          <WfMetricCard
            label="Total Applications"
            value="128"
            hint="Current queue scope"
          />
          <WfMetricCard
            label="Pending Review"
            value="42"
            hint="Needs HOP action"
          />
          <WfMetricCard
            label="Waiting Upload"
            value="17"
            hint="Evidence still pending"
          />
        </SimpleGrid>

        <WfPanel muted>
          <SimpleGrid cols={3} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search student or matrix no..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Session" value="2025/2026" />
            </WfAnnotated>
            <WfField label="Status" value="HOP Review" />
          </SimpleGrid>
        </WfPanel>

        <WfSection
          title="Flagged / Required Syllabus"
          subtitle="Applications with flagged review items or required syllabus handling."
        >
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "student", label: "Student", width: "1.4fr" },
                { key: "source", label: "Previous Programme", width: "1.5fr" },
                { key: "target", label: "Current Programme", width: "1.4fr" },
                { key: "flagged", label: "Flagged", width: "120px" },
                { key: "status", label: "Status", width: "140px" },
                { key: "action", label: "Action", width: "100px" },
              ]}
              rows={[
                [
                  <Text fw={800} key="1">
                    Aqilah Razak
                  </Text>,
                  <Text key="2">Diploma in IT</Text>,
                  <Text key="3">BIS (Hons)</Text>,
                  <WfPill key="4">3 units</WfPill>,
                  <WfPill key="5">Pending</WfPill>,
                  <WfButton key="6">View</WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    Nur Hidayah
                  </Text>,
                  <Text key="2">Diploma in CS</Text>,
                  <Text key="3">BCS (Data)</Text>,
                  <WfPill key="4">2 units</WfPill>,
                  <WfPill key="5">Awaiting</WfPill>,
                  <WfButton key="6">View</WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    Syafiq Zain
                  </Text>,
                  <Text key="2">Diploma in BA</Text>,
                  <Text key="3">BBA</Text>,
                  <WfPill key="4">1 unit</WfPill>,
                  <WfPill key="5">RP Ready</WfPill>,
                  <WfButton key="6">View</WfButton>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>

        <WfSection
          title="Standard Flow"
          subtitle="Applications that only contain standard articulation-matched courses."
        >
          <WfTable
            columns={[
              { key: "student", label: "Student", width: "1.4fr" },
              { key: "source", label: "Previous Programme", width: "1.5fr" },
              { key: "target", label: "Current Programme", width: "1.4fr" },
              { key: "courses", label: "Std. Courses", width: "130px" },
              { key: "status", label: "Status", width: "130px" },
              { key: "action", label: "Action", width: "100px" },
            ]}
            rows={[
              [
                <Text fw={800} key="1">
                  Nur Amira
                </Text>,
                <Text key="2">Diploma in Finance</Text>,
                <Text key="3">BBA Finance</Text>,
                <WfPill key="4">6 rows</WfPill>,
                <WfPill key="5">Review</WfPill>,
                <WfButton key="6">View</WfButton>,
              ],
              [
                <Text fw={800} key="1">
                  Adrian Lee
                </Text>,
                <Text key="2">Diploma in Media</Text>,
                <Text key="3">BMC</Text>,
                <WfPill key="4">5 rows</WfPill>,
                <WfPill key="5">Complete</WfPill>,
                <WfButton key="6">View</WfButton>,
              ],
            ]}
          />
        </WfSection>
      </>
    ),
  };
}

function allApplicationsPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfPageTitle
          title="All Applications"
          subtitle="View the full CTA application list and track status history."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>Back to Queue</WfButton>
            </WfAnnotated>
          }
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search student or matrix no..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Session" value="2025/2026" />
            </WfAnnotated>
            <WfField label="Faculty" value="Faculty of Computing" />
            <WfField label="Programme" value="BIS" />
          </SimpleGrid>
          <Box mt="md">
            <WfField label="Status" value="Pending Review, RP Done +2" />
          </Box>
        </WfPanel>

        <WfSection
          title="Submitted Applications"
          subtitle="Audit view across all filtered credit transfer records."
        >
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "student", label: "Student", width: "1.4fr" },
                { key: "source", label: "Source Programme", width: "1.8fr" },
                { key: "target", label: "Target Programme", width: "1.8fr" },
                { key: "session", label: "Session", width: "120px" },
                { key: "status", label: "Status", width: "130px" },
                { key: "updated", label: "Updated", width: "130px" },
              ]}
              rows={[
                [
                  <Text fw={800} key="1">
                    Nur Hidayah
                  </Text>,
                  <Text key="2">Diploma in Computer Science</Text>,
                  <Text key="3">BIS (Hons) Information Systems</Text>,
                  <Text key="4">2025/2026</Text>,
                  <WfPill key="5">Pending</WfPill>,
                  <Text key="6">06 Apr 2026</Text>,
                ],
                [
                  <Text fw={800} key="1">
                    Adrian Lee
                  </Text>,
                  <Text key="2">Diploma in Media Studies</Text>,
                  <Text key="3">BMC Strategic Communication</Text>,
                  <Text key="4">2025/2026</Text>,
                  <WfPill key="5">RP Done</WfPill>,
                  <Text key="6">05 Apr 2026</Text>,
                ],
                [
                  <Text fw={800} key="1">
                    Aqilah Razak
                  </Text>,
                  <Text key="2">Diploma in IT</Text>,
                  <Text key="3">BCS (Data Science)</Text>,
                  <Text key="4">2024/2025</Text>,
                  <WfPill key="5">Finalized</WfPill>,
                  <Text key="6">04 Apr 2026</Text>,
                ],
                [
                  <Text fw={800} key="1">
                    Siti Nabila
                  </Text>,
                  <Text key="2">Diploma in Finance</Text>,
                  <Text key="3">BBA (Finance)</Text>,
                  <Text key="4">2024/2025</Text>,
                  <WfPill key="5">Completed</WfPill>,
                  <Text key="6">02 Apr 2026</Text>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function applicationReviewPage() {
  return {
    canvasHeight: 1180,
    content: (
      <>
        <Text size="sm" fw={700} c="#66665f">
          Review Queue / Nur Hidayah
        </Text>

        <WfAnnotated label="card" side="left">
          <WfSection
            title="Application Information"
            subtitle="Student, source, and target programme details."
          >
            <SimpleGrid cols={3} spacing="md">
              <WfNotice
                title="Student Information"
                detail="Nur Hidayah • Matrix 20251234"
              />
              <WfNotice
                title="Source Programme"
                detail="Diploma in Computer Science • KPTM Cheras"
              />
              <WfNotice
                title="Target Programme"
                detail="BIS (Hons) Information Systems • Current semester 4"
              />
            </SimpleGrid>
          </WfSection>
        </WfAnnotated>

        <WfSection
          title="Uploaded Transcript"
          subtitle="One transcript file available for review."
        >
          <WfNotice
            title="Nur_Hidayah_Transcript.pdf"
            detail="Uploaded 06 Apr 2026 • 1 file"
            right={
              <Group gap="sm">
                <WfAnnotated label="button" side="top" block={false}>
                  <WfButton>View Transcript</WfButton>
                </WfAnnotated>
                <WfAnnotated label="button" side="top" block={false}>
                  <WfButton primary>Download</WfButton>
                </WfAnnotated>
              </Group>
            }
          />
        </WfSection>

        <WfSection
          title="Flagged Review Items (4)"
          subtitle="Courses requiring syllabus evidence or manual HOP review."
          right={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton>Request Syllabus Upload</WfButton>
            </WfAnnotated>
          }
        >
          <SimpleGrid cols={2} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search flagged review items..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Decision Filter" value="Pending" />
            </WfAnnotated>
          </SimpleGrid>
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "source", label: "Source Course", width: "1.7fr" },
                { key: "target", label: "Target Course", width: "1.3fr" },
                { key: "syllabus", label: "Syllabus", width: "1.1fr" },
                { key: "decision", label: "Decision", width: "130px" },
                { key: "action", label: "Action", width: "120px" },
              ]}
              rows={[
                [
                  <Text fw={800} key="1">
                    Discrete Math
                  </Text>,
                  <Text key="2">MTH1102</Text>,
                  <WfPill key="3">Pending upload</WfPill>,
                  <WfPill key="4">Pending</WfPill>,
                  <WfButton key="5">Assign RP</WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    Programming Lab
                  </Text>,
                  <Text key="2">CSC1204</Text>,
                  <WfPill key="3">Shared file</WfPill>,
                  <WfPill key="4">Approved</WfPill>,
                  <WfButton key="5">View</WfButton>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>

        <WfSection
          title="Standard Courses"
          subtitle="Eligible articulation-matched courses for quick HOP decisions."
        >
          <WfNotice
            title="Review Note"
            detail="Highlighted rows indicate modified courses. Review them before finalizing."
          />
          <Group justify="space-between">
            <Box style={{ minWidth: 240 }}>
              <WfAnnotated label="search bar" side="left">
                <WfField value="Search courses..." search />
              </WfAnnotated>
            </Box>
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Approve All</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Reject All</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Set Pending</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
          <WfTable
            columns={[
              { key: "source", label: "Source Course", width: "1.8fr" },
              { key: "target", label: "Target Course", width: "1.6fr" },
              { key: "credit", label: "Credit", width: "90px" },
              { key: "decision", label: "Decision", width: "130px" },
              { key: "notes", label: "Notes", width: "1.2fr" },
            ]}
            rows={[
              [
                <Text fw={800} key="1">
                  Database Systems
                </Text>,
                <Text key="2">CSC2103 Database</Text>,
                <Text key="3">3 CH</Text>,
                <WfPill key="4">Approved</WfPill>,
                <Text key="5">Aligned articulation rule</Text>,
              ],
              [
                <Text fw={800} key="1">
                  Systems Analysis
                </Text>,
                <Text key="2">ITT322 Systems Analysis</Text>,
                <Text key="3">3 CH</Text>,
                <WfPill key="4">Approved</WfPill>,
                <Text key="5">Standard match retained</Text>,
              ],
            ]}
          />
          <Group justify="flex-end">
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton primary>Finalize Review</WfButton>
            </WfAnnotated>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function articulationPage() {
  return {
    canvasHeight: 1080,
    content: (
      <>
        <WfPageTitle
          title="Articulation Management"
          subtitle="Maintain approved mappings for internal credit transfer."
          actions={
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Export</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Copy Session</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Import</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="left" block={false}>
                <WfButton primary>New Articulation</WfButton>
              </WfAnnotated>
            </Group>
          }
        />

        <SimpleGrid cols={4} spacing="md">
          <WfMetricCard
            label="Total Rules"
            value="388"
            hint="All articulation rows"
          />
          <WfMetricCard
            label="Approved"
            value="224"
            hint="Trusted auto-match"
          />
          <WfMetricCard
            label="Proposed"
            value="102"
            hint="Awaiting academic sign-off"
          />
          <WfMetricCard
            label="Composite"
            value="62"
            hint="Grouped source combinations"
          />
        </SimpleGrid>

        <WfPanel muted>
          <SimpleGrid cols={5} spacing="md">
            <WfAnnotated label="search bar">
              <WfField value="Search target or source course..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Faculty" value="All" />
            </WfAnnotated>
            <WfField label="Session" value="2025/2026" />
            <WfField label="Programme" value="All" />
            <WfField label="Institution" value="All" />
          </SimpleGrid>
          <Group justify="space-between" mt="md">
            <Group gap="sm">
              <WfPill>Approved</WfPill>
              <WfPill>Proposed</WfPill>
              <WfPill>Revoked</WfPill>
            </Group>
            <Text size="sm" fw={700} c="#66665f">
              Showing 342 of 388 rules across 12 programmes
            </Text>
          </Group>
        </WfPanel>

        <WfSection
          title="Articulation Blocks"
          subtitle="Grouped by target programme and source institution."
        >
          <SimpleGrid cols={3} spacing="md">
            {[
              ["BCS (Data Science)", "KPTM Cheras", "28 Courses", "Approved"],
              ["BBA (Finance)", "KUPTM KL", "18 Courses", "Mixed"],
              [
                "BMC Strategic Communication",
                "KPTM Bangi",
                "22 Courses",
                "Proposed",
              ],
            ].map((item, index) =>
              index === 0 ? (
                <WfAnnotated key={item[0]} label="card" side="left">
                  <WfPanel muted>
                    <Text fw={800}>{item[0]}</Text>
                    <Text size="sm" fw={700} c="#66665f">
                      {item[1]}
                    </Text>
                    <Group gap="sm" mt="sm">
                      <WfPill>{item[2]}</WfPill>
                      <WfPill>{item[3]}</WfPill>
                    </Group>
                    <Divider my="md" color="#ecece7" />
                    <Text size="sm" fw={700} c="#66665f">
                      Target programme, session, and policy summary
                    </Text>
                    <Box mt="md">
                      <WfButton primary>View Details</WfButton>
                    </Box>
                  </WfPanel>
                </WfAnnotated>
              ) : (
                <WfPanel key={item[0]} muted>
                  <Text fw={800}>{item[0]}</Text>
                  <Text size="sm" fw={700} c="#66665f">
                    {item[1]}
                  </Text>
                  <Group gap="sm" mt="sm">
                    <WfPill>{item[2]}</WfPill>
                    <WfPill>{item[3]}</WfPill>
                  </Group>
                  <Divider my="md" color="#ecece7" />
                  <Text size="sm" fw={700} c="#66665f">
                    Target programme, session, and policy summary
                  </Text>
                  <Box mt="md">
                    <WfButton primary>View Details</WfButton>
                  </Box>
                </WfPanel>
              ),
            )}
          </SimpleGrid>
          <WfNotice
            title="Copy Session"
            detail="Copied entries start fresh without RP assignment or previous comparison state."
          />
        </WfSection>
      </>
    ),
  };
}

function syllabusPage() {
  return {
    canvasHeight: 1120,
    content: (
      <>
        <WfPageTitle
          title="UPTM Syllabus Repository"
          subtitle="Manage comparison baselines with course, file, and extraction metadata."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton primary>Upload Syllabus</WfButton>
            </WfAnnotated>
          }
        />

        <SimpleGrid cols={5} spacing="md">
          <WfMetricCard label="Total" value="126" hint="Repository rows" />
          <WfMetricCard label="Target" value="94" hint="UPTM baseline files" />
          <WfMetricCard label="Ready" value="78" hint="Approved extraction" />
          <WfMetricCard label="Pending" value="16" hint="Needs attention" />
          <WfMetricCard
            label="Missing"
            value="12"
            hint="Target uploads still needed"
          />
        </SimpleGrid>

        <WfAnnotated label="card" side="left">
          <WfNotice
            title="Repository Coverage"
            detail="14 programme contexts are represented across the current syllabus repository."
            right={<WfPill>12 target uploads still needed</WfPill>}
          />
        </WfAnnotated>

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search by course, file, programme..." search />
            </WfAnnotated>
            <WfAnnotated label="dropdown">
              <WfField label="Type" value="Target" />
            </WfAnnotated>
            <WfField label="Faculty" value="All faculties" />
            <WfField label="Extraction" value="Approved + Pending" />
          </SimpleGrid>
        </WfPanel>

        <WfSection
          title="Repository Records"
          subtitle="Uploaded files, extraction status, and course context."
        >
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "course", label: "Course", width: "1.5fr" },
                { key: "context", label: "Academic Context", width: "1.6fr" },
                { key: "material", label: "Material", width: "1.2fr" },
                { key: "extraction", label: "Extraction", width: "140px" },
                { key: "uploaded", label: "Uploaded", width: "1.2fr" },
                { key: "actions", label: "Actions", width: "90px" },
              ]}
              rows={[
                [
                  <Text fw={800} key="1">
                    CSC3104 Database Management
                  </Text>,
                  <Text key="2">FCOM • 3 CH • Programme profile</Text>,
                  <WfPill key="3">PDF document</WfPill>,
                  <WfPill key="4">APPROVED</WfPill>,
                  <Text key="5">06 Apr 2026 • Uploader name</Text>,
                  <WfButton key="6">⋯</WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    MTH1102 Discrete Mathematics
                  </Text>,
                  <Text key="2">FCOM • 3 CH • Programme profile</Text>,
                  <WfPill key="3">XLSX workbook</WfPill>,
                  <WfPill key="4">PENDING</WfPill>,
                  <Text key="5">05 Apr 2026 • Uploader name</Text>,
                  <WfButton key="6">⋯</WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    ACC2201 Accounting Principles
                  </Text>,
                  <Text key="2">FBA • 3 CH • Programme profile</Text>,
                  <WfPill key="3">PDF document</WfPill>,
                  <WfPill key="4">READY</WfPill>,
                  <Text key="5">04 Apr 2026 • Uploader name</Text>,
                  <WfButton key="6">⋯</WfButton>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function reportsPage() {
  return {
    canvasHeight: 1120,
    content: (
      <>
        <WfPageTitle
          title="Reports & Analytics"
          subtitle="Leadership view of approval trends, institution performance, and queue pressure."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton primary>Open Export Center</WfButton>
            </WfAnnotated>
          }
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="dropdown">
              <WfField label="Session" value="2025/2026" />
            </WfAnnotated>
            <WfField label="Institution" value="All institutions" />
            <WfField label="Programme" value="All programmes" />
            <WfField
              label="Status Scope"
              value="Pending, Finalized, Completed"
            />
          </SimpleGrid>
        </WfPanel>

        <SimpleGrid cols={5} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard
              label="Total Received"
              value="182"
              hint="Current filter scope"
            />
          </WfAnnotated>
          <WfMetricCard
            label="In Review"
            value="64"
            hint="Workflow still active"
          />
          <WfMetricCard
            label="Approved"
            value="96"
            hint="Finalized / completed"
          />
          <WfMetricCard
            label="Approval Rate"
            value="72.4%"
            hint="Course-level approval rate"
          />
          <WfMetricCard
            label="Approved CH"
            value="238"
            hint="Approved credit hours"
          />
        </SimpleGrid>

        <WfSplit
          left={
            <WfAnnotated label="chart" side="left">
              <WfChart
                title="Application Mix"
                subtitle="Status buckets for leadership review."
                variant="donut"
              />
            </WfAnnotated>
          }
          right={
            <WfChart
              title="Recent Movement"
              subtitle="Received, approved, and completed by week."
              variant="line"
            />
          }
        />

        <WfSplit
          left={
            <WfChart
              title="Institution Volume"
              subtitle="Top source institutions by application count."
              variant="bars"
            />
          }
          right={
            <WfSection
              title="Queue & SLA"
              subtitle="Operational exceptions that still need attention."
            >
              <SimpleGrid cols={3} spacing="md">
                <WfMetricCard label="Pending" value="42" />
                <WfMetricCard label="RP Ready" value="18" />
                <WfMetricCard label="Ageing 14+" value="9" />
              </SimpleGrid>
              <WfAnnotated label="table">
                <WfTable
                  columns={[
                    { key: "student", label: "Student", width: "1.5fr" },
                    { key: "status", label: "Status", width: "1.4fr" },
                    { key: "age", label: "Age", width: "120px" },
                    { key: "units", label: "RP Units", width: "110px" },
                  ]}
                  rows={[
                    [
                      <Text fw={800} key="1">
                        Nur Hidayah
                      </Text>,
                      <WfPill key="2">Pending Review</WfPill>,
                      <Text key="3">18 days</Text>,
                      <Text key="4">3</Text>,
                    ],
                    [
                      <Text fw={800} key="1">
                        Adrian Lee
                      </Text>,
                      <WfPill key="2">Awaiting Upload</WfPill>,
                      <Text key="3">15 days</Text>,
                      <Text key="4">2</Text>,
                    ],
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

function exportCenterPage() {
  return {
    canvasHeight: 1020,
    content: (
      <>
        <WfPageTitle
          title="Export Center"
          subtitle="Download raw filtered datasets in CSV or XLSX."
        />

        <WfPanel muted>
          <SimpleGrid cols={4} spacing="md">
            <WfAnnotated label="dropdown">
              <WfField label="Session" value="2025/2026" />
            </WfAnnotated>
            <WfField label="Institution" value="All institutions" />
            <WfField label="Programme" value="All programmes" />
            <WfField label="Status Scope" value="Filtered analytics scope" />
          </SimpleGrid>
        </WfPanel>

        <SimpleGrid cols={5} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard
              label="Applications"
              value="182"
              hint="Rows in current scope"
            />
          </WfAnnotated>
          <WfMetricCard
            label="Courses"
            value="864"
            hint="Rows in current scope"
          />
          <WfMetricCard
            label="Review Units"
            value="126"
            hint="Rows in current scope"
          />
          <WfMetricCard
            label="Syllabi"
            value="214"
            hint="Rows in current scope"
          />
          <WfMetricCard
            label="Exports"
            value="54"
            hint="Rows in current scope"
          />
        </SimpleGrid>

        <WfSection
          title="Download Datasets"
          subtitle="XLSX exports include the active filters and row count summary."
        >
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "dataset", label: "Dataset", width: "1.2fr" },
                { key: "description", label: "Description", width: "2.6fr" },
                { key: "rows", label: "Rows", width: "90px" },
                { key: "csv", label: "CSV", width: "90px" },
                { key: "xlsx", label: "XLSX", width: "90px" },
              ]}
              rows={[
                [
                  <Text fw={800} key="1">
                    Applications
                  </Text>,
                  <Text key="2">
                    One row per filtered credit transfer application.
                  </Text>,
                  <Text key="3">182</Text>,
                  <WfButton key="4">CSV</WfButton>,
                  <WfAnnotated
                    key="5"
                    label="button"
                    side="right"
                    block={false}
                  >
                    <WfButton primary>XLSX</WfButton>
                  </WfAnnotated>,
                ],
                [
                  <Text fw={800} key="1">
                    Courses
                  </Text>,
                  <Text key="2">
                    All CTA course rows within the filtered application set.
                  </Text>,
                  <Text key="3">864</Text>,
                  <WfButton key="4">CSV</WfButton>,
                  <WfButton key="5" primary>
                    XLSX
                  </WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    Review Units
                  </Text>,
                  <Text key="2">
                    Grouped flagged-course review units used by HOP and RP
                    workflow.
                  </Text>,
                  <Text key="3">126</Text>,
                  <WfButton key="4">CSV</WfButton>,
                  <WfButton key="5" primary>
                    XLSX
                  </WfButton>,
                ],
                [
                  <Text fw={800} key="1">
                    Syllabi
                  </Text>,
                  <Text key="2">
                    Course-level syllabus evidence, extraction, and comparison
                    rows.
                  </Text>,
                  <Text key="3">214</Text>,
                  <WfButton key="4">CSV</WfButton>,
                  <WfButton key="5" primary>
                    XLSX
                  </WfButton>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function registryProgrammesPage() {
  return {
    canvasHeight: 1020,
    content: (
      <>
        <WfPageTitle
          title="Programmes"
          subtitle="Manage academic programmes and transfer policies."
        />

        <WfPanel muted>
          <Group justify="space-between" align="end" wrap="nowrap">
            <Box style={{ flex: "0 1 320px", minWidth: 280 }}>
              <WfAnnotated label="search bar" side="top">
                <WfField
                  value="Search by code, name, or institution..."
                  search
                />
              </WfAnnotated>
            </Box>

            <Group align="end" gap="sm" wrap="nowrap">
              <Box style={{ minWidth: 240 }}>
                <WfAnnotated label="dropdown" side="bottom">
                  <WfField label="Institution" value="All institutions" />
                </WfAnnotated>
              </Box>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Filters Active</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Add Programme</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
        </WfPanel>

        <WfSection
          title="UPTM Programmes"
          subtitle="Local programmes with faculty and transfer-policy context."
        >
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "code", label: "Code", width: "110px" },
                { key: "name", label: "Programme Name", width: "2fr" },
                { key: "branch", label: "Branch", width: "1fr" },
                { key: "faculty", label: "Faculty", width: "1.1fr" },
                { key: "credits", label: "Max Credits", width: "110px" },
                { key: "sem", label: "Admission Sem", width: "120px" },
                { key: "action", label: "Action", width: "90px" },
              ]}
              rows={[
                [
                  <WfPill key="1">BCS-DS</WfPill>,
                  <Text fw={800} key="2">
                    BCS (Data Science)
                  </Text>,
                  <Text key="3">KL Main</Text>,
                  <WfPill key="4">FCOM</WfPill>,
                  <Text key="5">60</Text>,
                  <Text key="6">Sem 4</Text>,
                  <WfButton key="7">⋯</WfButton>,
                ],
                [
                  <WfPill key="1">BBA-FIN</WfPill>,
                  <Text fw={800} key="2">
                    BBA (Finance)
                  </Text>,
                  <Text key="3">Cheras</Text>,
                  <WfPill key="4">FBA</WfPill>,
                  <Text key="5">60</Text>,
                  <Text key="6">Sem 4</Text>,
                  <WfAnnotated key="7" label="button" side="top" block={false}>
                    <WfButton>⋯</WfButton>
                  </WfAnnotated>,
                ],
              ]}
            />
          </WfAnnotated>
        </WfSection>

        <WfSection
          title="Other Institutions"
          subtitle="External programme records mapped by institution and branch."
        >
          <WfTable
            columns={[
              { key: "code", label: "Code", width: "110px" },
              { key: "name", label: "Programme Name", width: "2fr" },
              { key: "institution", label: "Institution", width: "1.5fr" },
              { key: "branch", label: "Branch", width: "1fr" },
              { key: "credits", label: "Max Credits", width: "110px" },
              { key: "sem", label: "Admission Sem", width: "120px" },
              { key: "action", label: "Action", width: "90px" },
            ]}
            rows={[
              [
                <WfPill key="1">DCS</WfPill>,
                <Text fw={800} key="2">
                  Diploma in Computer Science
                </Text>,
                <Text key="3">KPTM Cheras</Text>,
                <Text key="4">Cheras</Text>,
                <Text key="5">30</Text>,
                <Text key="6">Sem 2</Text>,
                <WfButton key="7">⋯</WfButton>,
              ],
              [
                <WfPill key="1">DFA</WfPill>,
                <Text fw={800} key="2">
                  Diploma in Finance
                </Text>,
                <Text key="3">KUPTM KL</Text>,
                <Text key="4">Main</Text>,
                <Text key="5">30</Text>,
                <Text key="6">Sem 2</Text>,
                <WfAnnotated key="7" label="button" side="top" block={false}>
                  <WfButton>⋯</WfButton>
                </WfAnnotated>,
              ],
            ]}
          />
        </WfSection>
      </>
    ),
  };
}

function getHopPageState(pageId: string) {
  switch (pageId) {
    case "hop-dashboard":
      return dashboardPage();
    case "hop-review-queue":
      return reviewQueuePage();
    case "hop-all-applications":
      return allApplicationsPage();
    case "hop-application-review":
      return applicationReviewPage();
    case "hop-articulation":
      return articulationPage();
    case "hop-syllabus":
      return syllabusPage();
    case "hop-reports":
      return reportsPage();
    case "hop-export-center":
      return exportCenterPage();
    case "hop-registry-programmes":
      return registryProgrammesPage();
    default:
      return dashboardPage();
  }
}

export function HopWireframePreview({
  page,
  previewRef,
}: HopWireframePreviewProps) {
  const state = getHopPageState(page.id);

  return (
    <WireframeCanvas
      canvasRef={previewRef}
      pageLabel={page.label}
      roleLabel="HOP"
      navItems={HOP_NAV_ITEMS}
      activeNavKey={getActiveNavKey(page.id)}
      canvasHeight={state.canvasHeight}
      workspaceLabel="Workspace"
      workspaceValue="Credit Transfer HOP Review"
      quickNote="Three applications are ready for final review and one export batch needs checking."
      searchPlaceholder="Search reviews, files, exports"
      headerAnnotationLabel="navbar"
      sidebarAnnotationLabel="sidebar"
    >
      {state.content}
    </WireframeCanvas>
  );
}
