import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();
const SOURCE_DIR = '/Users/aocai/AI/zhixue-brainstorm';

// Title mapping for Chinese names
const TOPIC_TITLES: Record<string, string> = {
  'error-analysis.md': '错误分析策略',
  'teacher-experience.md': '教师体验设计',
  'agent-lessons.md': 'Agent 经验教训',
  'regional-analytics.md': '区域数据分析',
};

const PLAN_TITLES: Record<string, string> = {
  'product-roadmap.md': '产品路线图',
  'ai-implementation.md': 'AI 实施方案',
  'commercialization.md': '商业化策略',
  'risk-and-actions.md': '风险与行动计划',
};

function readFile(relativePath: string): string {
  return fs.readFileSync(path.join(SOURCE_DIR, relativePath), 'utf-8');
}

function extractDecisions(content: string): Array<{ content: string; rationale: string }> {
  const decisions: Array<{ content: string; rationale: string }> = [];

  // Match table rows like: | 1 | 决策内容 | 理由 |
  const tableRegex = /\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/g;
  let match;
  while ((match = tableRegex.exec(content)) !== null) {
    const decision = match[2].trim();
    const rationale = match[3].trim();
    // Skip header rows
    if (decision === '决策' || decision === 'Decision' || decision.includes('---')) continue;
    decisions.push({ content: decision, rationale });
  }

  return decisions;
}

function extractCollisions(content: string): Array<{ content: string; resolution: string | null }> {
  const collisions: Array<{ content: string; resolution: string | null }> = [];

  // Extract collision/constraint table rows from session
  const constraintSection = content.match(/第四轮：实战约束碰撞[\s\S]*?(?=###|## |$)/);
  if (constraintSection) {
    const tableRegex = /\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/g;
    let match;
    while ((match = tableRegex.exec(constraintSection[0])) !== null) {
      const constraint = match[1].trim();
      const original = match[2].trim();
      const revised = match[3].trim();
      if (constraint === '约束' || constraint.includes('---')) continue;
      collisions.push({
        content: `${constraint}：原方案 - ${original}`,
        resolution: revised,
      });
    }
  }

  // Extract key discoveries as collisions
  const keyFindings = content.match(/\*\*关键发现\*\*：(.+)/);
  if (keyFindings) {
    collisions.push({
      content: keyFindings[1].trim(),
      resolution: null,
    });
  }

  const coreInsight = content.match(/\*\*核心洞察产生\*\*：[\s\S]*?>\s*(.+?)(?:\n|$)/);
  if (coreInsight) {
    collisions.push({
      content: coreInsight[1].trim(),
      resolution: null,
    });
  }

  return collisions;
}

function extractHypotheses(content: string): Array<{
  content: string;
  validation: string | null;
  successCriteria: string | null;
}> {
  const hypotheses: Array<{
    content: string;
    validation: string | null;
    successCriteria: string | null;
  }> = [];

  // Look for hypothesis sections with ### 假设 N pattern
  const hypothesisRegex = /### 假设 (\d+)：(.+?)(?=\n)/g;
  let match;
  while ((match = hypothesisRegex.exec(content)) !== null) {
    const title = match[2].trim();
    const startIdx = match.index;

    // Find the section content until next ### or end
    const nextSection = content.indexOf('\n### ', startIdx + 1);
    const sectionContent = nextSection > -1
      ? content.substring(startIdx, nextSection)
      : content.substring(startIdx);

    // Extract validation method
    const validationMatch = sectionContent.match(/\*\*验证方法\*\*：(.+)/);
    const validation = validationMatch ? validationMatch[1].trim() : null;

    // Extract success criteria
    const criteriaMatch = sectionContent.match(/\*\*成功标准\*\*：(.+)/);
    const successCriteria = criteriaMatch ? criteriaMatch[1].trim() : null;

    hypotheses.push({ content: title, validation, successCriteria });
  }

  return hypotheses;
}

function extractActionItems(content: string): Array<{
  content: string;
  owner: string | null;
  status: string;
}> {
  const items: Array<{ content: string; owner: string | null; status: string }> = [];

  // Match checkbox items: - [ ] or - [x]
  const checkboxRegex = /- \[([ x])\]\s*(.+)/g;
  let match;
  while ((match = checkboxRegex.exec(content)) !== null) {
    items.push({
      content: match[2].trim(),
      owner: null,
      status: match[1] === 'x' ? 'completed' : 'pending',
    });
  }

  // Match numbered action items from the action tracking table
  const actionTableRegex = /\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/g;
  while ((match = actionTableRegex.exec(content)) !== null) {
    const actionContent = match[2].trim();
    const owner = match[3].trim();
    const status = match[4].trim();
    if (actionContent === '行动项' || actionContent.includes('---')) continue;
    items.push({
      content: actionContent,
      owner: owner === '-' ? null : owner,
      status: status === '待启动' ? 'pending' : status === '进行中' ? 'in_progress' : 'pending',
    });
  }

  // Match numbered items under "下一步行动" sections (e.g., "1. 手动写3种...")
  const numberedRegex = /^\d+\.\s+(.+)$/gm;
  const actionSection = content.match(/## 下一步行动[\s\S]*?(?=## |$)/);
  if (actionSection) {
    while ((match = numberedRegex.exec(actionSection[0])) !== null) {
      const actionText = match[1].trim();
      // Skip if already captured in the table
      if (!items.some(i => actionText.includes(i.content) || i.content.includes(actionText))) {
        items.push({
          content: actionText,
          owner: null,
          status: 'pending',
        });
      }
    }
  }

  return items;
}

function extractPhase(content: string): string | null {
  if (content.includes('三阶段路线图') || content.includes('路线图')) return '规划';
  if (content.includes('技术架构') || content.includes('AI 引擎层')) return '技术';
  if (content.includes('定价分层') || content.includes('销售策略')) return '商业化';
  if (content.includes('风险') || content.includes('行动')) return '执行';
  return null;
}

// Determine which topics a session references based on content keywords
function findTopicReferences(
  sessionContent: string,
  topicMap: Map<string, string>
): string[] {
  const referencedTopicIds: string[] = [];

  const keywordToFile: Record<string, string[]> = {
    'error-analysis.md': ['错因', '错因分析', '知识点', '认知诊断'],
    'teacher-experience.md': ['教师', '学情日报', '推送', '批阅机', '教学处方'],
    'agent-lessons.md': ['Agent', 'agent', '分析卡片', '结构化', '自动分群'],
    'regional-analytics.md': ['教研员', '教育局', '区域', '校际', '联考'],
  };

  for (const [file, keywords] of Object.entries(keywordToFile)) {
    const topicId = topicMap.get(file);
    if (!topicId) continue;
    if (keywords.some(kw => sessionContent.includes(kw))) {
      referencedTopicIds.push(topicId);
    }
  }

  return referencedTopicIds;
}

// Determine which topics a plan references
function findPlanTopicReferences(
  planContent: string,
  topicMap: Map<string, string>
): string[] {
  const referencedTopicIds: string[] = [];

  const keywordToFile: Record<string, string[]> = {
    'error-analysis.md': ['错因', '知识点', '认知诊断', 'auto-tagging'],
    'teacher-experience.md': ['教师', '学情日报', '预警', '教学处方', '批阅'],
    'agent-lessons.md': ['Agent', 'agent', '卡片', '分群'],
    'regional-analytics.md': ['教研员', '教育局', '区域', '校际', '命题'],
  };

  for (const [file, keywords] of Object.entries(keywordToFile)) {
    const topicId = topicMap.get(file);
    if (!topicId) continue;
    if (keywords.some(kw => planContent.includes(kw))) {
      referencedTopicIds.push(topicId);
    }
  }

  return referencedTopicIds;
}

async function main() {
  console.log('Starting data import...\n');

  // Clear existing data (respecting foreign key order)
  await prisma.sessionTopic.deleteMany();
  await prisma.topicPlan.deleteMany();
  await prisma.decision.deleteMany();
  await prisma.collision.deleteMany();
  await prisma.hypothesis.deleteMany();
  await prisma.actionItem.deleteMany();
  await prisma.session.deleteMany();
  await prisma.topic.deleteMany();
  await prisma.plan.deleteMany();
  await prisma.project.deleteMany();
  console.log('Cleared existing data.');

  // 1. Create project
  const project = await prisma.project.create({
    data: {
      name: '智学网产品策略脑暴',
      description: '智学网AI融合数据产品策略规划工作空间',
    },
  });
  console.log(`Created project: ${project.name} (${project.id})`);

  // 2. Import session
  const sessionContent = readFile('sessions/2026-02-27-kickoff.md');
  const session = await prisma.session.create({
    data: {
      title: 'Kickoff 会议',
      date: new Date('2026-02-27'),
      content: sessionContent,
      summary: '首次脑暴：数据融合方向 + AI落地 + 商业化。确定了错因分析、结构化卡片、自动分群三大核心策略。',
      projectId: project.id,
    },
  });
  console.log(`Created session: ${session.title}`);

  // 3. Extract and create decisions from session
  const decisions = extractDecisions(sessionContent);
  for (const d of decisions) {
    await prisma.decision.create({
      data: {
        content: d.content,
        rationale: d.rationale,
        sessionId: session.id,
      },
    });
  }
  console.log(`Created ${decisions.length} decisions.`);

  // 4. Extract and create collisions from session
  const collisions = extractCollisions(sessionContent);
  for (const c of collisions) {
    await prisma.collision.create({
      data: {
        content: c.content,
        resolution: c.resolution,
        sessionId: session.id,
      },
    });
  }
  console.log(`Created ${collisions.length} collisions.`);

  // 5. Import topics
  const topicMap = new Map<string, string>(); // filename -> id
  const topicFiles = fs.readdirSync(path.join(SOURCE_DIR, 'topics'))
    .filter(f => f.endsWith('.md'));

  for (const file of topicFiles) {
    const title = TOPIC_TITLES[file] || file.replace('.md', '');
    const content = readFile(`topics/${file}`);
    const topic = await prisma.topic.create({
      data: {
        title,
        content,
        status: 'active',
        projectId: project.id,
      },
    });
    topicMap.set(file, topic.id);
    console.log(`Created topic: ${title}`);
  }

  // 6. Import plans
  const planMap = new Map<string, string>(); // filename -> id
  const planFiles = fs.readdirSync(path.join(SOURCE_DIR, 'plan'))
    .filter(f => f.endsWith('.md'));

  for (const file of planFiles) {
    const title = PLAN_TITLES[file] || file.replace('.md', '');
    const content = readFile(`plan/${file}`);
    const phase = extractPhase(content);

    const plan = await prisma.plan.create({
      data: {
        title,
        content,
        phase,
        projectId: project.id,
      },
    });
    planMap.set(file, plan.id);
    console.log(`Created plan: ${title} (phase: ${phase || 'none'})`);

    // Extract hypotheses from plans (mainly product-roadmap.md)
    const hypotheses = extractHypotheses(content);
    for (const h of hypotheses) {
      await prisma.hypothesis.create({
        data: {
          content: h.content,
          validation: h.validation,
          successCriteria: h.successCriteria,
          status: 'pending',
          planId: plan.id,
        },
      });
    }
    if (hypotheses.length > 0) {
      console.log(`  -> ${hypotheses.length} hypotheses extracted.`);
    }

    // Extract action items from plans (mainly risk-and-actions.md)
    const actionItems = extractActionItems(content);
    for (const a of actionItems) {
      await prisma.actionItem.create({
        data: {
          content: a.content,
          owner: a.owner,
          status: a.status,
          planId: plan.id,
        },
      });
    }
    if (actionItems.length > 0) {
      console.log(`  -> ${actionItems.length} action items extracted.`);
    }
  }

  // 7. Link session to topics
  const sessionTopicIds = findTopicReferences(sessionContent, topicMap);
  for (const topicId of sessionTopicIds) {
    await prisma.sessionTopic.create({
      data: { sessionId: session.id, topicId },
    });
  }
  console.log(`Linked session to ${sessionTopicIds.length} topics.`);

  // 8. Link plans to topics
  let topicPlanCount = 0;
  for (const [planFile, planId] of planMap.entries()) {
    const planContent = readFile(`plan/${planFile}`);
    const planTopicIds = findPlanTopicReferences(planContent, topicMap);
    for (const topicId of planTopicIds) {
      await prisma.topicPlan.create({
        data: { topicId, planId },
      });
      topicPlanCount++;
    }
  }
  console.log(`Created ${topicPlanCount} topic-plan links.`);

  // 9. Print summary
  console.log('\n--- Import Summary ---');
  const counts = {
    projects: await prisma.project.count(),
    sessions: await prisma.session.count(),
    topics: await prisma.topic.count(),
    plans: await prisma.plan.count(),
    decisions: await prisma.decision.count(),
    collisions: await prisma.collision.count(),
    hypotheses: await prisma.hypothesis.count(),
    actionItems: await prisma.actionItem.count(),
    sessionTopics: await prisma.sessionTopic.count(),
    topicPlans: await prisma.topicPlan.count(),
  };

  for (const [model, count] of Object.entries(counts)) {
    console.log(`  ${model}: ${count}`);
  }
  console.log('--- Import Complete ---');
}

main()
  .catch((e) => {
    console.error('Import failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
