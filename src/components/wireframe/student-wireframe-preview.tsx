import type { RefObject } from "react";
import { Box, Checkbox, Divider, Group, Progress, SimpleGrid, Text } from "@mantine/core";
import type { WireframePageDefinition } from "../../lib/wireframe/types";
import {
  WireframeCanvas,
  WfAnnotated,
  WfButton,
  WfField,
  WfListItem,
  WfMetricCard,
  WfNotice,
  WfPageTitle,
  WfPanel,
  WfPill,
  WfSection,
  WfSplit,
  WfStepper,
  WfTable,
} from "./wireframe-primitives";

type StudentWireframePreviewProps = {
  page: WireframePageDefinition;
  previewRef?: RefObject<HTMLDivElement | null>;
};

const STUDENT_NAV_ITEMS = [
  { key: "dashboard", label: "Dashboard" },
  { key: "cta", label: "New Application" },
  { key: "applications", label: "My Applications" },
  { key: "articulation", label: "Articulation" },
];

function getActiveNavKey(pageId: string) {
  if (pageId === "student-dashboard") return "dashboard";
  if (pageId.startsWith("cta-step-")) return "cta";
  if (pageId === "student-applications") return "applications";
  if (pageId === "student-articulation") return "articulation";
  return "dashboard";
}

function dashboardPage() {
  return {
    canvasHeight: 980,
    content: (
      <>
        <WfPageTitle
          title="Student Dashboard"
          subtitle="Welcome back. Track your current application and recent transfer activity."
          actions={
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton primary>Start Application</WfButton>
            </WfAnnotated>
          }
        />

        <SimpleGrid cols={4} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard label="Applications" value="04" hint="All saved records" />
          </WfAnnotated>
          <WfMetricCard label="Drafts" value="01" hint="Ready to continue" />
          <WfMetricCard label="Pending" value="02" hint="Under review" />
          <WfMetricCard label="Completed" value="01" hint="Final outcome available" />
        </SimpleGrid>

        <WfSplit
          left={
            <WfSection
              title="Active Draft"
              subtitle="Continue your current credit transfer submission."
              right={<WfPill>Step 2 of 4</WfPill>}
            >
              <Text fw={800}>BIS Hons. Information Technology</Text>
              <Text size="sm" c="#66665f">
                City University • 28 transcript courses imported • Updated 12 minutes ago
              </Text>
              <WfAnnotated label="progress bar">
                <Progress value={48} color="dark" radius="xl" size="lg" />
              </WfAnnotated>
              <Group gap="sm">
                <WfPill>Profile complete</WfPill>
                <WfPill>Transcript uploaded</WfPill>
                <WfPill>Mapping pending</WfPill>
              </Group>
              <Group justify="space-between">
                <Text size="sm" fw={700} c="#66665f">
                  Next action: review mapped courses and flagged items.
                </Text>
                <WfAnnotated label="button" side="top" block={false}>
                  <WfButton primary>Continue Draft</WfButton>
                </WfAnnotated>
              </Group>
            </WfSection>
          }
          right={
            <WfSection title="Quick Overview" subtitle="Current workflow signals for your applications.">
              <WfNotice
                title="Pending HOP Review"
                detail="Your latest application is waiting for academic review."
                right={<WfPill>Open</WfPill>}
              />
              <WfNotice
                title="Syllabus Reminder"
                detail="4 courses may still require supporting syllabi."
                right={<WfPill>Needed</WfPill>}
              />
              <WfNotice
                title="Completed Result"
                detail="One application already has a finalized outcome."
                right={<WfPill>Done</WfPill>}
              />
            </WfSection>
          }
        />

        <WfAnnotated label="list">
          <WfSection
            title="Recent Applications"
            subtitle="Open, continue, or review your latest records."
            right={
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>View All</WfButton>
              </WfAnnotated>
            }
          >
            <WfListItem
              title="BIS Hons. Information Technology"
              detail="City University • 24 mapped courses • Updated 2 days ago"
              right={<WfPill>Pending Review</WfPill>}
            />
            <WfListItem
              title="BBA Marketing"
              detail="Community College • 18 mapped courses • Awaiting syllabus upload"
              right={<WfButton>View</WfButton>}
            />
            <WfListItem
              title="Diploma Credit Transfer"
              detail="Kolej Metro • Completed and exported"
              right={<WfButton>Open</WfButton>}
            />
          </WfSection>
        </WfAnnotated>
      </>
    ),
  };
}

function stepOnePage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfAnnotated label="tabs">
          <WfStepper activeIndex={0} />
        </WfAnnotated>
        <WfSection
          title="Profile & Academic Setup"
          subtitle="Confirm your student identity and programme context before transcript upload."
        >
          <SimpleGrid cols={2} spacing="md">
            <WfAnnotated label="textbox">
              <WfField label="Full Name" value="Aiman Syah" />
            </WfAnnotated>
            <WfField label="Matrix Number" value="20251234" />
            <WfField label="Email" value="aiman@student.uptm.edu.my" />
            <WfField label="Phone Number" value="+60 12-345 6789" />
          </SimpleGrid>
        </WfSection>

        <WfSection title="Source Institution" subtitle="Choose the programme details that match your previous study record.">
          <SimpleGrid cols={2} spacing="md">
            <WfAnnotated label="dropdown">
              <WfField label="Institution" value="City University" />
            </WfAnnotated>
            <WfField label="Branch" value="Main Campus" />
            <WfField label="Academic Session" value="2025/2026" />
            <WfField label="Previous Programme" value="Diploma in Computer Science" />
          </SimpleGrid>
          <Divider color="#ecece7" />
          <WfAnnotated label="checkbox">
            <Group gap="sm">
              <Checkbox checked readOnly label="I confirm these details are correct" color="dark" />
            </Group>
          </WfAnnotated>
        </WfSection>

        <WfSection title="Target Programme" subtitle="Select the UPTM destination programme used for matching.">
          <SimpleGrid cols={2} spacing="md">
            <WfField label="Faculty" value="Faculty of Computing" />
            <WfField label="Target Programme" value="BIS Hons. Information Technology" />
            <WfField label="Current Semester" value="Semester 4" />
            <WfField label="Intake" value="September 2025" />
          </SimpleGrid>
          <Group justify="space-between" mt="sm">
            <Text size="sm" fw={700} c="#66665f">
              Saving this step creates the profile context used in the next transcript import stage.
            </Text>
            <Group gap="sm">
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton>Save Draft</WfButton>
              </WfAnnotated>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Continue to Transcript</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function stepTwoPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfAnnotated label="tabs">
          <WfStepper activeIndex={1} />
        </WfAnnotated>
        <WfSection title="Upload Transcript" subtitle="Import your transcript so the system can extract and prepare course rows.">
          <WfNotice
            title="Transcript Upload Area"
            detail="Drag and drop a PDF or choose a file to start extraction."
            right={
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Choose File</WfButton>
              </WfAnnotated>
            }
          />
          <WfPanel muted p={22}>
            <WfAnnotated label="image placeholder">
              <Box
                style={{
                  height: 150,
                  border: "2px dashed #a8a8a1",
                  borderRadius: 16,
                  display: "grid",
                  placeItems: "center",
                  background: "#ffffff",
                }}
              >
                <Text fw={800} c="#66665f">
                  Transcript Placeholder
                </Text>
              </Box>
            </WfAnnotated>
          </WfPanel>
        </WfSection>

        <WfSection title="Uploaded File" subtitle="Imported file details and extraction summary.">
          <WfNotice
            title="CityUniversity_Transcript.pdf"
            detail="Uploaded today • 1 file • 28 courses extracted from the transcript."
            right={
              <Group gap="sm">
                <WfAnnotated label="button" side="top" block={false}>
                  <WfButton>Preview</WfButton>
                </WfAnnotated>
                <WfButton>Replace</WfButton>
              </Group>
            }
          />
        </WfSection>

        <WfSection title="Extracted Courses" subtitle="Review the imported subjects before continuing to matching.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "code", label: "Course Code", width: "1fr" },
                { key: "name", label: "Course Name", width: "2fr" },
                { key: "credit", label: "Credits", width: "110px" },
                { key: "grade", label: "Grade", width: "110px" },
              ]}
              rows={[
                [<Text fw={800} key="1">CSC301</Text>, <Text key="2">Database Systems</Text>, <Text key="3">3</Text>, <Text key="4">A-</Text>],
                [<Text fw={800} key="1">CSC302</Text>, <Text key="2">Software Engineering</Text>, <Text key="3">3</Text>, <Text key="4">B+</Text>],
                [<Text fw={800} key="1">CSC303</Text>, <Text key="2">Networks and Security</Text>, <Text key="3">4</Text>, <Text key="4">A</Text>],
                [<Text fw={800} key="1">MAT201</Text>, <Text key="2">Discrete Mathematics</Text>, <Text key="3">3</Text>, <Text key="4">B</Text>],
              ]}
            />
          </WfAnnotated>
          <Group justify="space-between" mt="sm">
            <Text size="sm" fw={700} c="#66665f">
              Extraction is complete. Continue to course mapping after checking the imported rows.
            </Text>
            <Group gap="sm">
              <WfButton>Back</WfButton>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Continue to Mapping</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function stepThreePage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfAnnotated label="tabs">
          <WfStepper activeIndex={2} />
        </WfAnnotated>
        <WfSection title="Course Mapping Review" subtitle="Review the proposed source-to-target course matches before submission.">
          <WfAnnotated label="card" side="left">
            <WfNotice
              title="Application Summary"
              detail="28 imported courses • 22 mapped automatically • 6 still need manual review or supporting evidence."
              right={<WfPill>Ready for review</WfPill>}
            />
          </WfAnnotated>
        </WfSection>

        <WfSection title="Matched Courses" subtitle="Compare source courses, suggested targets, and the current match source.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "source", label: "Source Course", width: "2.2fr" },
                { key: "target", label: "Target Course", width: "2.2fr" },
                { key: "credit", label: "Credits", width: "120px" },
                { key: "origin", label: "Source", width: "140px" },
                { key: "status", label: "Status", width: "150px" },
              ]}
              rows={[
                [<Text fw={800} key="1">CSC301 Database Systems</Text>, <Text key="2">ITT310 Database Design</Text>, <Text key="3">3 → 3</Text>, <Text key="4">Articulation</Text>, <WfPill key="5">Approved</WfPill>],
                [<Text fw={800} key="1">CSC302 Software Engineering</Text>, <Text key="2">ITT318 Software Project</Text>, <Text key="3">3 → 3</Text>, <Text key="4">AI Suggestion</Text>, <WfPill key="5">Review</WfPill>],
                [<Text fw={800} key="1">CSC303 Networks and Security</Text>, <Text key="2">ITT325 Network Security</Text>, <Text key="3">4 → 3</Text>, <Text key="4">Manual Match</Text>, <WfPill key="5">Flagged</WfPill>],
                [<Text fw={800} key="1">CSC304 Data Analytics</Text>, <Text key="2">ITT332 Data Intelligence</Text>, <Text key="3">3 → 3</Text>, <Text key="4">Articulation</Text>, <WfPill key="5">Approved</WfPill>],
              ]}
            />
          </WfAnnotated>
          <WfAnnotated label="checkbox">
            <Group align="center" gap="sm">
              <Checkbox checked readOnly label="I have reviewed the mapped courses shown above" color="dark" />
            </Group>
          </WfAnnotated>
          <Group justify="space-between">
            <Text size="sm" fw={700} c="#66665f">
              Six courses are still in review and may require syllabus uploads in the next step.
            </Text>
            <Group gap="sm">
              <WfButton>Back</WfButton>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>Save & Submit</WfButton>
              </WfAnnotated>
            </Group>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function stepFourPage() {
  return {
    canvasHeight: 1040,
    content: (
      <>
        <WfAnnotated label="tabs">
          <WfStepper activeIndex={3} />
        </WfAnnotated>
        <WfSection title="Syllabus Upload" subtitle="Provide supporting evidence for courses that still need manual academic review.">
          <WfAnnotated label="card" side="left">
            <WfNotice
              title="4 courses require syllabus uploads"
              detail="Upload the official syllabus for any course that is still flagged or awaiting supporting evidence."
              right={<WfPill>4 pending</WfPill>}
            />
          </WfAnnotated>

          {[
            ["CSC303 Networks and Security", "ITT325 Network Security", "Pending upload"],
            ["CSC308 Operating Systems", "ITT327 Systems Administration", "Shared syllabus available"],
            ["MAT201 Discrete Mathematics", "MTH215 Discrete Structures", "Optional replacement"],
          ].map((item, index) => (
            <WfPanel key={item[0]} muted>
              <Group justify="space-between" align="center" wrap="nowrap">
                <Box>
                  <Text fw={800}>{item[0]}</Text>
                  <Text size="sm" fw={700} c="#66665f">
                    {item[1]}
                  </Text>
                  <Box mt={8}>
                    <WfPill>{item[2]}</WfPill>
                  </Box>
                </Box>
                <Group gap="sm">
                  {index === 0 ? (
                    <WfAnnotated label="image placeholder" block={false}>
                      <Box
                        style={{
                          width: 120,
                          height: 72,
                          border: "1px solid #a8a8a1",
                          borderRadius: 14,
                          background: "#ffffff",
                          position: "relative",
                        }}
                      >
                        <Box
                          style={{
                            position: "absolute",
                            inset: 14,
                            border: "1px solid #a8a8a1",
                            borderRadius: 10,
                          }}
                        />
                        <Divider
                          style={{ position: "absolute", inset: 14, transform: "rotate(24deg)" }}
                          color="#a8a8a1"
                        />
                        <Divider
                          style={{ position: "absolute", inset: 14, transform: "rotate(-24deg)" }}
                          color="#a8a8a1"
                        />
                      </Box>
                    </WfAnnotated>
                  ) : (
                    <Box
                      style={{
                        width: 120,
                        height: 72,
                        border: "1px solid #a8a8a1",
                        borderRadius: 14,
                        background: "#ffffff",
                        position: "relative",
                      }}
                    >
                      <Box
                        style={{
                          position: "absolute",
                          inset: 14,
                          border: "1px solid #a8a8a1",
                          borderRadius: 10,
                        }}
                      />
                      <Divider
                        style={{ position: "absolute", inset: 14, transform: "rotate(24deg)" }}
                        color="#a8a8a1"
                      />
                      <Divider
                        style={{ position: "absolute", inset: 14, transform: "rotate(-24deg)" }}
                        color="#a8a8a1"
                      />
                    </Box>
                  )}
                  {index === 0 ? (
                    <WfAnnotated label="button" side="top" block={false}>
                      <WfButton primary>Upload</WfButton>
                    </WfAnnotated>
                  ) : (
                    <WfButton primary>Upload</WfButton>
                  )}
                  <WfButton>View File</WfButton>
                </Group>
              </Group>
            </WfPanel>
          ))}

          <Group justify="flex-end">
            <WfButton>Back</WfButton>
            <WfAnnotated label="button" side="top" block={false}>
              <WfButton primary>Complete Uploads</WfButton>
            </WfAnnotated>
          </Group>
        </WfSection>
      </>
    ),
  };
}

function applicationsPage() {
  return {
    canvasHeight: 980,
    content: (
      <>
        <SimpleGrid cols={4} spacing="md">
          <WfMetricCard label="Total" value="04" hint="All applications" />
          <WfMetricCard label="Drafts" value="01" hint="Ready to continue" />
          <WfMetricCard label="Pending" value="02" hint="Still in workflow" />
          <WfMetricCard label="Completed" value="01" hint="Final result issued" />
        </SimpleGrid>

        <WfAnnotated label="card" side="left">
          <WfSection
            title="All Applications"
            subtitle="Filter, open, and continue your saved credit transfer records."
            right={
              <Group gap="sm">
              <Box style={{ minWidth: 220 }}>
                <WfAnnotated label="search bar" side="left">
                  <WfField value="Search applications" search />
                </WfAnnotated>
              </Box>
              <WfAnnotated label="button" side="top" block={false}>
                <WfButton primary>New Application</WfButton>
              </WfAnnotated>
            </Group>
          }
        >
            <WfListItem
              title="BIS Hons. Information Technology"
              detail="City University • 24 mapped courses • Updated 2 days ago"
              right={
                <WfAnnotated label="badge" side="right" block={false}>
                  <WfPill>Pending Review</WfPill>
                </WfAnnotated>
              }
            />
            <WfListItem
              title="BBA Marketing"
              detail="Community College • 18 mapped courses • Awaiting syllabus upload"
              right={<WfButton>View</WfButton>}
            />
            <WfListItem
              title="Diploma Credit Transfer"
              detail="Kolej Metro • 12 mapped courses • Completed"
              right={<WfButton>Open</WfButton>}
            />
            <WfListItem
              title="BIT Software Engineering"
              detail="Open University • Draft record • Saved this week"
              right={<WfButton primary>Continue</WfButton>}
            />
          </WfSection>
        </WfAnnotated>
      </>
    ),
  };
}

function articulationPage() {
  return {
    canvasHeight: 980,
    content: (
      <>
        <WfSection title="Articulation Browser" subtitle="Browse approved mappings and filter by session or programme.">
          <SimpleGrid cols={5} spacing="md">
            <WfAnnotated label="dropdown" side="left">
              <WfField label="Faculty" value="Computing" />
            </WfAnnotated>
            <WfField label="Session" value="2025/2026" />
            <WfField label="Programme" value="BIS Hons. IT" />
            <WfAnnotated label="search bar" side="left">
              <WfField value="Search source course" search />
            </WfAnnotated>
            <Box style={{ alignSelf: "end" }}>
              <WfPill>Approved only</WfPill>
            </Box>
          </SimpleGrid>
        </WfSection>

        <SimpleGrid cols={3} spacing="md">
          <WfAnnotated label="card" side="left">
            <WfMetricCard label="Approved" value="148" hint="Trusted mappings" />
          </WfAnnotated>
          <WfMetricCard label="Proposed" value="19" hint="Pending review" />
          <WfMetricCard label="Composite" value="12" hint="Grouped source logic" />
        </SimpleGrid>

        <WfSection title="Mapped Courses" subtitle="Structured view of target course equivalencies.">
          <WfAnnotated label="table">
            <WfTable
              columns={[
                { key: "session", label: "Session", width: "120px" },
                { key: "source", label: "Source Course", width: "2fr" },
                { key: "target", label: "Target Course", width: "2fr" },
                { key: "institution", label: "Institution", width: "1.5fr" },
                { key: "status", label: "Status", width: "140px" },
                { key: "credit", label: "Credits", width: "90px" },
              ]}
              rows={[
                [<Text key="1">2025/26</Text>, <Text fw={800} key="2">CSC301 Database Systems</Text>, <Text key="3">ITT310 Database Design</Text>, <Text key="4">City University</Text>, <WfPill key="5">Approved</WfPill>, <Text key="6">3</Text>],
                [<Text key="1">2025/26</Text>, <Text fw={800} key="2">CSC302 Software Engineering</Text>, <Text key="3">ITT318 Software Project</Text>, <Text key="4">City University</Text>, <WfPill key="5">Approved</WfPill>, <Text key="6">3</Text>],
                [<Text key="1">2025/26</Text>, <Text fw={800} key="2">CSC303 Networks and Security</Text>, <Text key="3">ITT325 Network Security</Text>, <Text key="4">City University</Text>, <WfPill key="5">Composite</WfPill>, <Text key="6">4</Text>],
                [<Text key="1">2024/25</Text>, <Text fw={800} key="2">MAT201 Discrete Mathematics</Text>, <Text key="3">MTH215 Discrete Structures</Text>, <Text key="4">Kolej Metro</Text>, <WfPill key="5">Proposed</WfPill>, <Text key="6">3</Text>],
              ]}
            />
          </WfAnnotated>
        </WfSection>
      </>
    ),
  };
}

function getStudentPageState(pageId: string) {
  switch (pageId) {
    case "student-dashboard":
      return dashboardPage();
    case "cta-step-1":
      return stepOnePage();
    case "cta-step-2":
      return stepTwoPage();
    case "cta-step-3":
      return stepThreePage();
    case "cta-step-4":
      return stepFourPage();
    case "student-applications":
      return applicationsPage();
    case "student-articulation":
      return articulationPage();
    default:
      return dashboardPage();
  }
}

export function StudentWireframePreview({
  page,
  previewRef,
}: StudentWireframePreviewProps) {
  const state = getStudentPageState(page.id);
  const hasHeaderAnnotation =
    page.id === "student-dashboard" || page.id === "student-applications";

  return (
    <WireframeCanvas
      canvasRef={previewRef}
      pageLabel={page.label}
      roleLabel="Student"
      navItems={STUDENT_NAV_ITEMS}
      activeNavKey={getActiveNavKey(page.id)}
      canvasHeight={state.canvasHeight}
      workspaceLabel="Current Programme"
      workspaceValue="BIS Hons. Information Technology"
      quickNote="Draft saved recently and one application is awaiting academic review."
      searchPlaceholder="Search pages, drafts, applications"
      headerAnnotationLabel={hasHeaderAnnotation ? "navbar" : undefined}
      sidebarAnnotationLabel="sidebar"
    >
      {state.content}
    </WireframeCanvas>
  );
}
