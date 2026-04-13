import { readFile } from "node:fs/promises";
import path from "node:path";

const SECTION_CONFIG = {
  "AUTH MODELS (BETTER-AUTH)": {
    key: "auth",
    label: "Auth and Identity",
    accent: "#2563eb",
    surface: "#eff6ff",
  },
  "FYP CORE MODELS (CTA)": {
    key: "cta",
    label: "CTA Workflow",
    accent: "#b45309",
    surface: "#fffbeb",
  },
  "EXPORT / INTEGRATION MODEL": {
    key: "export",
    label: "Export and File Layer",
    accent: "#7c3aed",
    surface: "#f5f3ff",
  },
  "SYLLABUS (SOURCE + TARGET)": {
    key: "syllabus",
    label: "Syllabus Repository",
    accent: "#047857",
    surface: "#f0fdf4",
  },
  "ARTICULATION LIST (REFERENCE ONLY)": {
    key: "articulation",
    label: "Articulation and Shared Review",
    accent: "#dc2626",
    surface: "#fff7ed",
  },
  "STAGED SYLLABUS COMPARISON": {
    key: "comparison",
    label: "Comparison Telemetry",
    accent: "#4f46e5",
    surface: "#eef2ff",
  },
} as const;

const SECTION_ORDER = [
  "AUTH MODELS (BETTER-AUTH)",
  "FYP CORE MODELS (CTA)",
  "SYLLABUS (SOURCE + TARGET)",
  "ARTICULATION LIST (REFERENCE ONLY)",
  "STAGED SYLLABUS COMPARISON",
  "EXPORT / INTEGRATION MODEL",
] as const;

type SectionHeading = keyof typeof SECTION_CONFIG;

type DraftField = {
  name: string;
  rawType: string;
  attributes: string;
};

type DraftRelation = {
  id: string;
  sourceModel: string;
  targetModel: string;
  sourceFields: string[];
  referenceFields: string[];
  optional: boolean;
};

type DraftModel = {
  name: string;
  sectionHeading: SectionHeading;
  order: number;
  fields: DraftField[];
  relations: DraftRelation[];
  uniqueConstraints: string[][];
};

export type ErdField = {
  name: string;
  type: string;
  optional: boolean;
  list: boolean;
  isPrimaryKey: boolean;
  isForeignKey: boolean;
  isUnique: boolean;
};

export type ErdRelation = {
  id: string;
  sourceModel: string;
  targetModel: string;
  sourceFields: string[];
  referenceFields: string[];
  optional: boolean;
  sourceUnique: boolean;
  label: string;
};

export type ErdModel = {
  name: string;
  sectionKey: string;
  sectionLabel: string;
  order: number;
  fields: ErdField[];
  relations: ErdRelation[];
};

export type ErdSection = {
  key: string;
  label: string;
  accent: string;
  surface: string;
  models: ErdModel[];
};

export type PrismaErdData = {
  schemaPath: string;
  generatedAt: string;
  modelCount: number;
  relationCount: number;
  sections: ErdSection[];
  relations: ErdRelation[];
};

function stripInlineComment(line: string) {
  const commentIndex = line.indexOf("//");

  if (commentIndex === -1) {
    return line.trim();
  }

  return line.slice(0, commentIndex).trim();
}

function unwrapType(rawType: string) {
  if (rawType.endsWith("[]")) {
    return rawType.slice(0, -2).replace(/\?$/, "");
  }

  return rawType.replace(/\?$/, "");
}

function isOptionalType(rawType: string) {
  return rawType.endsWith("?");
}

function isListType(rawType: string) {
  return rawType.endsWith("[]");
}

function extractSectionHeading(line: string): SectionHeading | null {
  const match = line.trim().match(/^\/\/\s+(.+)$/);

  if (!match) {
    return null;
  }

  const heading = match[1].trim();

  if (heading in SECTION_CONFIG) {
    return heading as SectionHeading;
  }

  return null;
}

function parseFieldLine(line: string) {
  const cleanedLine = stripInlineComment(line);

  if (!cleanedLine) {
    return null;
  }

  const match = cleanedLine.match(/^(\w+)\s+([^\s]+)(?:\s+(.*))?$/);

  if (!match) {
    return null;
  }

  return {
    name: match[1],
    rawType: match[2],
    attributes: match[3] ?? "",
  };
}

function parseRelation(
  sourceModel: string,
  rawType: string,
  attributes: string,
): DraftRelation | null {
  if (!attributes.includes("@relation(")) {
    return null;
  }

  const sourceFieldsMatch = attributes.match(/fields:\s*\[([^\]]+)\]/);
  const referenceFieldsMatch = attributes.match(/references:\s*\[([^\]]+)\]/);

  if (!sourceFieldsMatch || !referenceFieldsMatch) {
    return null;
  }

  const sourceFields = sourceFieldsMatch[1]
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);
  const referenceFields = referenceFieldsMatch[1]
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);
  const targetModel = unwrapType(rawType);

  return {
    id: `${sourceModel}:${sourceFields.join("|")}:${targetModel}:${referenceFields.join("|")}`,
    sourceModel,
    targetModel,
    sourceFields,
    referenceFields,
    optional: isOptionalType(rawType),
  };
}

function normalizeFieldSet(fields: string[]) {
  return [...fields].sort().join("|");
}

function isRelationUnique(model: DraftModel, relation: DraftRelation) {
  if (relation.sourceFields.length === 1) {
    const matchingField = model.fields.find(
      (field) => field.name === relation.sourceFields[0],
    );

    if (
      matchingField &&
      (matchingField.attributes.includes("@unique") ||
        matchingField.attributes.includes("@id"))
    ) {
      return true;
    }
  }

  const relationFieldSet = normalizeFieldSet(relation.sourceFields);

  return model.uniqueConstraints.some(
    (constraint) => normalizeFieldSet(constraint) === relationFieldSet,
  );
}

export function parsePrismaErdSchema(
  schema: string,
  schemaPath = "prisma/schema.prisma",
): PrismaErdData {
  const modelNames = Array.from(
    schema.matchAll(/^model\s+(\w+)\s*\{/gm),
    (match) => match[1],
  );
  const modelNameSet = new Set(modelNames);
  const lines = schema.split(/\r?\n/);
  const draftModels: DraftModel[] = [];

  let currentSection: SectionHeading = "FYP CORE MODELS (CTA)";
  let currentModel: DraftModel | null = null;

  for (const line of lines) {
    const sectionHeading = extractSectionHeading(line);

    if (sectionHeading) {
      currentSection = sectionHeading;
      continue;
    }

    const trimmedLine = line.trim();

    if (!currentModel) {
      const modelMatch = trimmedLine.match(/^model\s+(\w+)\s*\{$/);

      if (modelMatch) {
        currentModel = {
          name: modelMatch[1],
          sectionHeading: currentSection,
          order: draftModels.length,
          fields: [],
          relations: [],
          uniqueConstraints: [],
        };
      }

      continue;
    }

    if (trimmedLine.startsWith("@@unique(") || trimmedLine.startsWith("@@id(")) {
      const constraintMatch = trimmedLine.match(/\[([^\]]+)\]/);

      if (constraintMatch) {
        currentModel.uniqueConstraints.push(
          constraintMatch[1]
            .split(",")
            .map((field) => field.trim())
            .filter(Boolean),
        );
      }

      continue;
    }

    if (trimmedLine === "}") {
      draftModels.push(currentModel);
      currentModel = null;
      continue;
    }

    if (
      !trimmedLine ||
      trimmedLine.startsWith("//") ||
      trimmedLine.startsWith("@@")
    ) {
      continue;
    }

    const parsedField = parseFieldLine(trimmedLine);

    if (!parsedField) {
      continue;
    }

    currentModel.fields.push(parsedField);

    const relation = parseRelation(
      currentModel.name,
      parsedField.rawType,
      parsedField.attributes,
    );

    if (relation) {
      currentModel.relations.push(relation);
    }
  }

  const relations = draftModels.flatMap((model) =>
    model.relations.map((relation) => ({
      ...relation,
      sourceUnique: isRelationUnique(model, relation),
      label:
        relation.sourceFields.length > 0
          ? relation.sourceFields.join(", ")
          : relation.sourceModel,
    })),
  );

  const models = draftModels.map<ErdModel>((model) => {
    const foreignKeyFields = new Set(
      model.relations.flatMap((relation) => relation.sourceFields),
    );
    const sectionConfig = SECTION_CONFIG[model.sectionHeading];

    return {
      name: model.name,
      sectionKey: sectionConfig.key,
      sectionLabel: sectionConfig.label,
      order: model.order,
      fields: model.fields
        .filter((field) => !modelNameSet.has(unwrapType(field.rawType)))
        .map((field) => ({
          name: field.name,
          type: field.rawType,
          optional: isOptionalType(field.rawType),
          list: isListType(field.rawType),
          isPrimaryKey: field.attributes.includes("@id"),
          isForeignKey: foreignKeyFields.has(field.name),
          isUnique: field.attributes.includes("@unique"),
        })),
      relations: relations.filter((relation) => relation.sourceModel === model.name),
    };
  });

  const sections: ErdSection[] = [];

  for (const heading of SECTION_ORDER) {
    const config = SECTION_CONFIG[heading];
    const sectionModels = models.filter(
      (model) => model.sectionKey === config.key,
    );

    if (sectionModels.length === 0) {
      continue;
    }

    sections.push({
      key: config.key,
      label: config.label,
      accent: config.accent,
      surface: config.surface,
      models: sectionModels.sort((left, right) => left.order - right.order),
    });
  }

  return {
    schemaPath,
    generatedAt: new Date().toISOString(),
    modelCount: models.length,
    relationCount: relations.length,
    sections,
    relations,
  };
}

export async function readPrismaErdData(): Promise<PrismaErdData> {
  const configuredPath = process.env.PRISMA_SCHEMA_PATH;
  const absoluteSchemaPath = configuredPath
    ? path.resolve(process.cwd(), configuredPath)
    : path.resolve(process.cwd(), "..", "prisma", "schema.prisma");
  const schema = await readFile(absoluteSchemaPath, "utf8");

  return parsePrismaErdSchema(
    schema,
    configuredPath ? configuredPath : "../prisma/schema.prisma",
  );
}
