// ==========================================
// 预设决策模板
// ==========================================

export interface DecisionTemplate {
  id: string;
  name: string;
  icon: string;
  description: string;
  template: string;
}

export const decisionTemplates: DecisionTemplate[] = [
  {
    id: 'find_job',
    name: '找工作',
    icon: '💼',
    description: '努力寻找一份理想的工作',
    template: '我想找一份{行业}相关的工作，希望能够发挥自己的专业能力。'
  },
  {
    id: 'buy_house',
    name: '买房',
    icon: '🏠',
    description: '购置房产，安定下来',
    template: '我想在{城市}买一套房子，预算大概{金额}元左右。'
  },
  {
    id: 'invest_stock',
    name: '投资股票',
    icon: '📈',
    description: '进行股票投资',
    template: '我想投资股票，看好{行业}板块的发展前景。'
  },
  {
    id: 'start_business',
    name: '创业',
    icon: '🚀',
    description: '开始自己的创业项目',
    template: '我想创业，打算做{项目}这个方向。'
  },
  {
    id: 'study',
    name: '学习深造',
    icon: '📚',
    description: '提升学历或学习新技能',
    template: '我想继续学习，打算{学习内容}，提升自己的能力。'
  },
  {
    id: 'save_family',
    name: '帮助家人',
    icon: '👨‍👩‍👧‍👦',
    description: '提醒或帮助家人',
    template: '我想提醒{家人}注意{事情}，希望能帮助到他们。'
  },
  {
    id: 'travel',
    name: '旅行',
    icon: '✈️',
    description: '出去旅游看看世界',
    template: '我想去{地方}旅行，看看那边的风景。'
  },
  {
    id: 'exercise',
    name: '锻炼身体',
    icon: '🏃',
    description: '开始健身锻炼',
    template: '我想开始锻炼身体，计划{运动方式}，保持健康。'
  },
  {
    id: 'make_friends',
    name: '结交朋友',
    icon: '🤝',
    description: '认识新朋友',
    template: '我想认识新朋友，希望能遇到志同道合的人。'
  }
];

/**
 * 根据ID获取决策模板
 */
export const getTemplateById = (id: string): DecisionTemplate | undefined => {
  return decisionTemplates.find(t => t.id === id);
};
