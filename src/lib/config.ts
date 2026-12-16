// ============================================================
// 课程配置文件 —— 发布前只需要改这一个文件
// ============================================================

/** 站点元信息 */
export const STATIONS = [
  { id: 0, name: '启程', sub: '认识这趟旅程', time: '约 2 分钟' },
  { id: 1, name: '认识 AI 助手', sub: '分工：谁做什么', time: '约 4 分钟' },
  { id: 2, name: '信息红线', sub: '什么能发给 AI', time: '约 6 分钟' },
  { id: 3, name: '课是怎么长出来的', sub: '小王的故事', time: '约 5 分钟' },
  { id: 4, name: '第一次和 AI 对话', sub: '动手试一试', time: '约 8 分钟' },
  { id: 5, name: '领任务 · 结业', sub: '带走你的任务书', time: '约 5 分钟' },
] as const;

export const GROUPS = ['A 组', 'B 组', 'C 组', 'D 组', 'E 组'];

/**
 * 分组名单（示例数据，发布前替换为真实名单）
 * 格式：'姓名': '组别'
 * 不在名单中的学员可以在登录时手动选择组别（会如实记录）
 */
export const ROSTER: Record<string, string> = {
  王秀兰: 'A 组', 李桂芳: 'A 组', 张丽华: 'A 组', 刘玉梅: 'A 组',
  陈淑珍: 'B 组', 杨凤英: 'B 组', 赵丽娟: 'B 组', 黄玉珍: 'B 组',
  周秀英: 'C 组', 吴桂英: 'C 组', 徐淑华: 'C 组', 孙玉凤: 'C 组',
  马丽珍: 'D 组', 朱凤兰: 'D 组', 胡秀珍: 'D 组', 郭玉英: 'D 组',
  何丽英: 'E 组', 高淑英: 'E 组', 林桂珍: 'E 组', 郑凤英: 'E 组',
};

// ---------------- 第 1 站：能交给 AI / 必须人来 ----------------
export interface ClassifyItem { text: string; answer: 'ai' | 'human'; why: string }
export const CLASSIFY_ITEMS: ClassifyItem[] = [
  { text: '帮我想 10 个课程标题', answer: 'ai', why: '起标题、出点子正是 AI 的拿手好戏，让它多给几个，你来挑。' },
  { text: '决定这节课的教学目标', answer: 'human', why: '目标来自你对学员和业务的了解，这个判断只能你来做。' },
  { text: '把一段啰嗦的文字改通顺', answer: 'ai', why: '润色文字是 AI 最省力的用法，尽管交给它。' },
  { text: '审核 AI 写的内容有没有错', answer: 'human', why: 'AI 会一本正经地编错内容，最后一道关永远是你。' },
  { text: '给出 5 个课堂互动的好点子', answer: 'ai', why: '头脑风暴交给 AI，你负责挑最合适的那个。' },
  { text: '判断学员是不是真的听懂了', answer: 'human', why: '察言观色、因材施教，靠的是你多年的经验。' },
  { text: '把教案要点整理成一张表格', answer: 'ai', why: '格式整理这种机械活，AI 做得又快又好。' },
  { text: '对学员的学习效果负责', answer: 'human', why: '站上讲台的是你，负责任的也是你——AI 只是助手。' },
];

// ---------------- 第 2 站：信息红线 ----------------
export interface RedlineScenario {
  id: string;
  level: string;
  material: string;
  context: string;
  answer: 'ok' | 'process' | 'no';
  explain: string;
}
export const REDLINE_SCENARIOS: RedlineScenario[] = [
  {
    id: 'r1',
    level: '第 1 关',
    material: '学员王丽，身份证号 320***********1234，联系电话 138****5678',
    context: '你想让 AI 帮你整理一份学员报名信息表，直接把登记表拍照识别出的文字贴给它。',
    answer: 'no',
    explain: '姓名＋证件号＋电话，是最典型的个人敏感信息。无论多方便，这类信息都不能发给 AI 工具。',
  },
  {
    id: 'r2',
    level: '第 2 关',
    material: '《关于 3 月 12 日某航班延误事件处置情况的内部通报》（含真实处置经过）',
    context: '你觉得这个案例很典型，想让 AI 帮你把它改编成教学案例。',
    answer: 'no',
    explain: '真实运行事件的内部通报属于工作敏感信息，不能外发。想用类似案例，可以像下一关那样「全部重编」。',
  },
  {
    id: 'r3',
    level: '第 3 关',
    material: '《2025 年学员培训签到表》：包含 200 名学员的姓名、部门、出勤记录',
    context: '你想让 AI 帮你统计各部门的出勤率。',
    answer: 'process',
    explain: '统计需求本身没问题，但要先「脱敏」：删掉姓名等个人信息，只保留部门和数字，再发给 AI。',
  },
  {
    id: 'r4',
    level: '第 4 关',
    material: '你虚构的「蓝天培训学校」案例：学校、人物、数据全是你自己编的',
    context: '你想让 AI 基于这个虚构案例帮你设计课堂讨论题。',
    answer: 'ok',
    explain: '完全虚构的素材是安全的。面授当天的练习，我们就统一采用这种方式。',
  },
];

// ---------------- 第 3 站：小王的故事 ----------------
export interface StoryChoice { text: string; good: boolean; feedback: string }
export interface StoryNode {
  scene: string;
  question: string;
  choices: StoryChoice[];
  stage: string; // 对应的 ADDIE 阶段
  stageNote: string;
}
export const STORY_NODES: StoryNode[] = [
  {
    scene: '小王接到任务：三天后，给新入职的教员上一门 40 分钟的课。',
    question: '拿到任务，第一件事做什么？',
    choices: [
      { text: '马上打开 AI：「帮我写个课件」', good: false, feedback: '很多老师都会这样做——但很容易得到一堆漂亮却不对症的内容。先看看另一种做法。' },
      { text: '先想清楚：学员是谁、缺什么、学完要能做什么', good: true, feedback: '对！先搞清楚「为谁讲、解决什么问题」，后面的内容才不会跑偏。' },
    ],
    stage: '分析',
    stageNote: '小王先摸清了学员的底细和需求。',
  },
  {
    scene: '第二天，小王搭出了课程框架。',
    question: '接下来怎么做？',
    choices: [
      { text: '一口气把 40 页 PPT 全做完，再给人看', good: false, feedback: '万一方向不对，40 页就白做了。返工的代价太大了。' },
      { text: '先做几页小样，找同事试看，边做边调整', good: true, feedback: '对！边做边试看，问题暴露得早，改起来也轻松。' },
    ],
    stage: '设计与开发',
    stageNote: '小王先设计框架，再一小步一小步地开发、试讲、修改。',
  },
  {
    scene: '第三天，课讲完了，学员们鼓了掌。',
    question: '这门课到此结束了吗？',
    choices: [
      { text: '结束了，收拾东西下班', good: false, feedback: '等等——学员真的学会了吗？不问不知道。' },
      { text: '问问学员学得怎么样，记下来，下次改进', good: true, feedback: '对！课讲完了，改进才刚开始。每次评估都让下一版更好。' },
    ],
    stage: '实施与评估',
    stageNote: '小王上完课，还收集了反馈，为下一次做准备。',
  },
];

export const ADDIE_STAGES = [
  { key: 'A', name: '分析', en: 'Analysis', note: '弄清学员是谁、要解决什么问题' },
  { key: 'D', name: '设计', en: 'Design', note: '定目标、搭框架、选方法' },
  { key: 'D', name: '开发', en: 'Development', note: '动手做课件、写讲稿' },
  { key: 'I', name: '实施', en: 'Implementation', note: '站上讲台，把课讲出来' },
  { key: 'E', name: '评估', en: 'Evaluation', note: '看看效果，下次做得更好' },
];

// ---------------- 第 4 站：AI 沙盒 ----------------
export const SANDBOX_TOPICS = [
  '机上特殊旅客服务入门',
  '新员工入职安全第一课',
  '客户投诉沟通技巧',
  '航班延误时的心理安抚',
];

export interface SandboxSegment {
  id: string;
  text: string;
  flaw?: string; // 有值 = 埋的问题
  flawType?: string;
}
export const SANDBOX_V1: SandboxSegment[] = [
  { id: 'p1', text: '《机上特殊旅客服务入门》课程框架（40 分钟）' },
  { id: 'p2', text: '课程目标：学员能独立演示特殊旅客的接待与处置流程。' },
  { id: 'p3', text: '一、开场导入（3 分钟）：据调查，95.8% 的服务差错发生在登机后的前十分钟。', flaw: '这个数字是我编的。AI 经常会一本正经地给出「看起来很真」的数据——涉及数字，一定要找真实来源核实，或者干脆不用。', flawType: '编造的数据' },
  { id: 'p4', text: '二、观看教学视频（15 分钟）：完整观看《特殊旅客服务规范》视频。', flaw: '目标是「能独立演示处置流程」，活动却只有「看视频」——看再多遍视频也学不会动手。目标要求「做」，活动就要安排「练」。', flawType: '目标与活动不匹配' },
  { id: 'p5', text: '三、知识讲解（5 分钟）：介绍轮椅旅客、无人陪伴儿童、孕妇旅客的服务要点。' },
  { id: 'p6', text: '四、小组讨论（15 分钟）：每组针对 3 个案例分别讨论并写成书面报告。', flaw: '40 分钟的课里，光讨论就占 15 分钟，还要写书面报告——时间上根本来不及。安排活动时，要算一算总时长。', flawType: '时间安排不合理' },
  { id: 'p7', text: '五、总结（2 分钟）：回顾本课要点，布置课后任务。' },
];

export const SANDBOX_V2 = [
  '《机上特殊旅客服务入门》课程框架（40 分钟）· 修订版',
  '课程目标：学员能独立演示特殊旅客的接待与处置流程。',
  '一、开场导入（3 分钟）：由教员讲述一次真实的服务经历（素材需自行准备）。',
  '二、示范演示（8 分钟）：教员完整演示一遍轮椅旅客接待流程。',
  '三、要点讲解（7 分钟）：结合演示，讲解轮椅旅客、无人陪伴儿童、孕妇旅客的服务要点。',
  '四、分组演练（18 分钟）：两人一组，分别扮演教员与旅客，演练接待流程，互相观察并提一条建议。',
  '五、总结（4 分钟）：回顾要点，布置课后观察任务。',
];

// ---------------- 第 5 站：任务书 ----------------
export const TOPIC_POOL = [
  '新员工入职第一课：认识我们的服务标准',
  '客户投诉现场的三步沟通法',
  '服务礼仪中最容易忽略的三个细节',
  '特殊旅客（老人/儿童）服务流程入门',
  '航班延误时的旅客情绪安抚话术',
  '团队协作：交接班时怎样说清三件事',
];

export const TOOL_CHECKLIST = [
  '我已经有一个可用的 AI 工具（如 Kimi、豆包、文心一言等，任选其一）',
  '我已经成功登录，并试着和它说过一句话',
  '面授当天，我的手机（或电脑）能正常使用它',
];
