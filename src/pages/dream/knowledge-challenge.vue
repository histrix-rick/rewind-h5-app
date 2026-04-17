<template>
  <view class="knowledge-challenge-page">
    <!-- Top Navigation Bar -->
    <view class="top-nav-bar">
      <view class="nav-left" @click="goBack">
        <text class="material-icon">arrow_back_ios_new</text>
        <text class="nav-text">返回</text>
      </view>
      <view class="nav-center">
        <text class="nav-title">知识验证</text>
      </view>
      <view class="nav-right"></view>
    </view>

    <!-- Main Content -->
    <scroll-view class="challenge-scroll" scroll-y="true">
      <!-- 头部信息 -->
      <view class="header-section">
        <view class="challenge-title">知识验证挑战</view>
        <view class="challenge-desc" v-if="educationLevel">
          <text class="level-name">{{ educationLevel.name }}</text>
          <text class="passing-score">及格线: {{ educationLevel.passingScore }}分</text>
        </view>
      </view>

      <!-- 加载中 -->
      <view class="loading-section" v-if="loading">
        <view class="loading-spinner"></view>
        <text class="loading-text">正在加载题目...</text>
      </view>

      <!-- 答题区域 -->
      <view class="questions-section" v-else-if="!showResult">
        <view class="progress-bar">
          <view class="progress-fill" :style="{ width: progressPercent + '%' }"></view>
          <text class="progress-text">{{ currentIndex + 1 }} / {{ questions.length }}</text>
        </view>

        <view class="question-card">
          <view class="question-header">
            <text class="question-num">第 {{ currentIndex + 1 }} 题</text>
            <text class="question-subject" v-if="currentQuestion?.subject">
              {{ getSubjectText(currentQuestion.subject) }}
            </text>
          </view>
          <text class="question-text">{{ currentQuestion?.questionText }}</text>

          <view class="options-list">
            <view
              v-for="(option, idx) in options"
              :key="idx"
              class="option-item"
              :class="{ selected: selectedAnswer === option.key }"
              @click="selectOption(option.key)"
            >
              <text class="option-key">{{ option.key }}</text>
              <text class="option-value">{{ option.value }}</text>
            </view>
          </view>
        </view>

        <view class="action-buttons">
          <button
            class="action-btn prev"
            :disabled="currentIndex === 0"
            @click="prevQuestion"
          >
            上一题
          </button>
          <button
            class="action-btn next"
            v-if="currentIndex < questions.length - 1"
            :disabled="!selectedAnswer"
            @click="nextQuestion"
          >
            下一题
          </button>
          <button
            class="action-btn submit"
            v-else
            :disabled="!selectedAnswer"
            :loading="submitting"
            @click="submitAnswers"
          >
            提交答案
          </button>
        </view>
      </view>

      <!-- 结果展示 -->
      <view class="result-section" v-else>
        <view class="result-card" :class="{ passed: result?.passed }">
          <text class="result-icon">{{ result?.passed ? '🎉' : '😔' }}</text>
          <text class="result-title">{{ result?.passed ? '恭喜通过！' : '很遗憾未通过' }}</text>
          <view class="score-display">
            <text class="score-value">{{ result?.score }}</text>
            <text class="score-unit">分</text>
          </view>
          <view class="score-detail">
            <text>答对 {{ result?.correctCount }}/{{ result?.totalQuestions }} 题</text>
            <text>及格线: {{ result?.passingScore }}分</text>
          </view>
          <text class="result-message">{{ result?.message }}</text>
        </view>

        <view class="result-questions" v-if="result?.results">
          <view class="result-question-item" v-for="(item, idx) in result.results" :key="idx">
            <view class="result-question-header">
              <text class="result-question-num">第 {{ idx + 1 }} 题</text>
              <text class="result-question-status" :class="{ correct: item.correct }">
                {{ item.correct ? '✓ 正确' : '✗ 错误' }}
              </text>
            </view>
            <text class="result-question-text">{{ getQuestionText(item.questionId) }}</text>
            <view class="result-answer-row">
              <text class="result-answer-label">你的答案:</text>
              <text class="result-answer-value" :class="{ wrong: !item.correct }">
                {{ item.userAnswer }}
              </text>
            </view>
            <view class="result-answer-row" v-if="!item.correct">
              <text class="result-answer-label">正确答案:</text>
              <text class="result-answer-value correct">{{ item.correctAnswer }}</text>
            </view>
            <text class="result-explanation" v-if="item.explanation">{{ item.explanation }}</text>
          </view>
        </view>

        <view class="result-actions">
          <button class="result-btn retry" v-if="!result?.passed" @click="retryChallenge">
            重新挑战
          </button>
          <button class="result-btn continue" @click="goToDream">
            {{ result?.passed ? '继续编辑' : '返回' }}
          </button>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { getChallengeQuestions, checkAnswers } from '@/api/knowledgeChallenge';
import { getActiveEducationLevels } from '@/api/dreamMeta';
import type {
  KnowledgeQuestion,
  EducationLevel,
  AnswerCheckRequest,
  AnswerCheckResponse,
  QuestionAnswer
} from '@/types';

const dreamId = ref<string>('');
const levelId = ref<number>(0);
const educationLevel = ref<EducationLevel | null>(null);

const loading = ref(true);
const submitting = ref(false);
const showResult = ref(false);
const questions = ref<KnowledgeQuestion[]>([]);
const answers = ref<Record<number, string>>({});
const currentIndex = ref(0);
const result = ref<AnswerCheckResponse | null>(null);

const currentQuestion = computed(() => questions.value[currentIndex.value] || null);

const selectedAnswer = computed({
  get: () => {
    const q = currentQuestion.value;
    return q ? (answers.value[q.id] || '') : '';
  },
  set: (val: string) => {
    const q = currentQuestion.value;
    if (q) {
      answers.value[q.id] = val;
    }
  }
});

const options = computed(() => {
  const q = currentQuestion.value;
  if (!q) return [];
  return [
    { key: 'A', value: q.optionA },
    { key: 'B', value: q.optionB },
    { key: 'C', value: q.optionC },
    { key: 'D', value: q.optionD }
  ].filter(o => o.value);
});

const progressPercent = computed(() => {
  if (questions.value.length === 0) return 0;
  return ((currentIndex.value + 1) / questions.value.length) * 100;
});

const getSubjectText = (subject: string) => {
  const subjectMap: Record<string, string> = {
    'CHINESE': '语文',
    'MATH': '数学',
    'ENGLISH': '英语',
    'PHYSICS': '物理',
    'CHEMISTRY': '化学',
    'BIOLOGY': '生物',
    'HISTORY': '历史',
    'GEOGRAPHY': '地理',
    'POLITICS': '政治',
    'GENERAL': '综合'
  };
  return subjectMap[subject] || subject;
};

const getQuestionText = (questionId: number) => {
  const q = questions.value.find(q => q.id === questionId);
  return q?.questionText || '';
};

const selectOption = (key: string) => {
  selectedAnswer.value = key;
};

const prevQuestion = () => {
  if (currentIndex.value > 0) {
    currentIndex.value--;
  }
};

const nextQuestion = () => {
  if (currentIndex.value < questions.value.length - 1) {
    currentIndex.value++;
  }
};

const goBack = () => {
  uni.navigateBack();
};

const loadEducationLevel = async () => {
  try {
    const levels = await getActiveEducationLevels();
    const level = levels.find(l => l.id === levelId.value);
    if (level) {
      educationLevel.value = level;
    }
  } catch (e) {
    console.error('Failed to load education level:', e);
  }
};

const loadQuestions = async () => {
  loading.value = true;
  try {
    const data = await getChallengeQuestions(levelId.value, 3);
    questions.value = data;
    answers.value = {};
    currentIndex.value = 0;
  } catch (e) {
    console.error('Failed to load questions:', e);
    uni.showToast({ title: '加载题目失败', icon: 'none' });
  } finally {
    loading.value = false;
  }
};

const submitAnswers = async () => {
  if (!selectedAnswer.value) {
    uni.showToast({ title: '请选择答案', icon: 'none' });
    return;
  }

  const answerList: QuestionAnswer[] = questions.value.map((q) => ({
    questionId: q.id,
    answer: answers.value[q.id] || ''
  }));

  const request: AnswerCheckRequest = {
    educationLevelId: levelId.value,
    answers: answerList
  };

  submitting.value = true;
  try {
    const data = await checkAnswers(request);
    result.value = data;
    showResult.value = true;
  } catch (e) {
    console.error('Failed to submit answers:', e);
    uni.showToast({ title: '提交失败', icon: 'none' });
  } finally {
    submitting.value = false;
  }
};

const retryChallenge = () => {
  showResult.value = false;
  result.value = null;
  loadQuestions();
};

const goToDream = () => {
  // 返回到编辑梦境页面
  if (dreamId.value) {
    uni.redirectTo({
      url: `/pages/dream/edit?id=${dreamId.value}`
    });
  } else {
    uni.navigateBack();
  }
};

onMounted(async () => {
  const pages = getCurrentPages();
  const currentPage = pages[pages.length - 1];
  const options = currentPage.options as any;

  if (options.dreamId) {
    dreamId.value = options.dreamId;
  }
  if (options.levelId) {
    levelId.value = parseInt(options.levelId);
  }

  // 先加载学历水平信息
  await loadEducationLevel();
  // 再加载题目
  loadQuestions();
});
</script>

<style lang="scss" scoped>
.material-icon {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 40rpx;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-feature-settings: 'liga';
  -webkit-font-smoothing: antialiased;
  vertical-align: middle;
}

.knowledge-challenge-page {
  min-height: 100vh;
  background: #f9f9fe;
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  position: relative;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow-x: hidden;
  box-sizing: border-box;
}

// Top Navigation Bar
.top-nav-bar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  height: 128rpx;
  padding: 0 48rpx;
  padding-top: var(--status-bar-height, 0rpx);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(40rpx);
  -webkit-backdrop-filter: blur(40rpx);
  box-shadow: 0 2rpx 0 rgba(0, 0, 0, 0.05);
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
}

.nav-left, .nav-right {
  display: flex;
  align-items: center;
  gap: 8rpx;
  min-width: 120rpx;
  transition: transform 0.2s;

  &:active {
    transform: scale(0.95);
  }
}

.nav-left {
  justify-content: flex-start;
}

.nav-right {
  justify-content: flex-end;
}

.nav-text {
  font-size: 32rpx;
  font-weight: 500;
  color: #0058bc;
}

.nav-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.nav-title {
  font-size: 36rpx;
  font-weight: 600;
  color: #1a1c1f;
  letter-spacing: -0.02em;
}

.challenge-scroll {
  flex: 1;
  padding-top: 176rpx;
  padding-bottom: 80rpx;
  padding-left: 32rpx;
  padding-right: 32rpx;
  overflow-y: auto;
  box-sizing: border-box;
}

.header-section {
  text-align: center;
  margin-bottom: 48rpx;

  .challenge-title {
    font-size: 40rpx;
    font-weight: 700;
    color: #1a1c1f;
    margin-bottom: 16rpx;
  }

  .challenge-desc {
    display: flex;
    justify-content: center;
    gap: 24rpx;

    .level-name {
      font-size: 28rpx;
      color: #0058bc;
      font-weight: 600;
      background: rgba(0, 88, 188, 0.1);
      padding: 8rpx 20rpx;
      border-radius: 9999px;
    }

    .passing-score {
      font-size: 26rpx;
      color: #717786;
    }
  }
}

.loading-section {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 120rpx 0;

  .loading-spinner {
    width: 60rpx;
    height: 60rpx;
    border: 4rpx solid #e5e7eb;
    border-top-color: #0058bc;
    border-radius: 50%;
    animation: spin 1s linear infinite;
    margin-bottom: 24rpx;
  }

  .loading-text {
    font-size: 28rpx;
    color: #717786;
  }
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

.questions-section {
  .progress-bar {
    position: relative;
    height: 12rpx;
    background: #e5e7eb;
    border-radius: 6rpx;
    margin-bottom: 48rpx;

    .progress-fill {
      height: 100%;
      background: #0058bc;
      border-radius: 6rpx;
      transition: width 0.3s ease;
    }

    .progress-text {
      position: absolute;
      top: 24rpx;
      right: 0;
      font-size: 24rpx;
      color: #717786;
    }
  }

  .question-card {
    background: #fff;
    border-radius: 32rpx;
    padding: 40rpx;
    margin-bottom: 32rpx;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24rpx;

      .question-num {
        font-size: 28rpx;
        font-weight: 600;
        color: #0058bc;
      }

      .question-subject {
        font-size: 24rpx;
        color: #717786;
        background: rgba(113, 119, 134, 0.1);
        padding: 4rpx 12rpx;
        border-radius: 8rpx;
      }
    }

    .question-text {
      font-size: 32rpx;
      color: #1a1c1f;
      line-height: 1.6;
      margin-bottom: 40rpx;
      font-weight: 500;
    }

    .options-list {
      display: flex;
      flex-direction: column;
      gap: 16rpx;

      .option-item {
        display: flex;
        align-items: flex-start;
        gap: 16rpx;
        padding: 24rpx;
        background: #f3f3f8;
        border-radius: 16rpx;
        border: 2rpx solid transparent;
        transition: all 0.2s ease;

        &.selected {
          background: rgba(0, 88, 188, 0.05);
          border-color: #0058bc;
        }

        .option-key {
          font-size: 28rpx;
          font-weight: 600;
          color: #0058bc;
          width: 40rpx;
          flex-shrink: 0;
        }

        .option-value {
          font-size: 28rpx;
          color: #1a1c1f;
          line-height: 1.5;
          flex: 1;
        }
      }
    }
  }

  .action-buttons {
    display: flex;
    gap: 16rpx;

    .action-btn {
      flex: 1;
      padding: 28rpx;
      border-radius: 9999px;
      font-size: 30rpx;
      font-weight: 600;
      border: none;
      box-sizing: border-box;

      &.prev {
        background: #F3F3F8;
        color: #717786;

        &[disabled] {
          opacity: 0.5;
        }
      }

      &.next,
      &.submit {
        background: #0058bc;
        color: #fff;

        &[disabled] {
          opacity: 0.5;
          background: #93C5FD;
        }
      }

      &::after {
        border: none;
      }
    }
  }
}

.result-section {
  .result-card {
    background: #fff;
    border-radius: 32rpx;
    padding: 60rpx 40rpx;
    text-align: center;
    margin-bottom: 32rpx;
    border: 4rpx solid transparent;
    box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

    &.passed {
      border-color: #0058bc;
    }

    .result-icon {
      font-size: 80rpx;
      display: block;
      margin-bottom: 16rpx;
    }

    .result-title {
      font-size: 36rpx;
      font-weight: 700;
      color: #1a1c1f;
      margin-bottom: 32rpx;
    }

    .score-display {
      margin-bottom: 24rpx;

      .score-value {
        font-size: 72rpx;
        font-weight: 700;
        color: #0058bc;
      }

      .score-unit {
        font-size: 28rpx;
        color: #717786;
      }
    }

    .score-detail {
      display: flex;
      justify-content: center;
      gap: 32rpx;
      margin-bottom: 24rpx;

      text {
        font-size: 26rpx;
        color: #717786;
      }
    }

    .result-message {
      font-size: 28rpx;
      color: #64748B;
      line-height: 1.5;
    }
  }

  .result-questions {
    margin-bottom: 32rpx;

    .result-question-item {
      background: #fff;
      border-radius: 24rpx;
      padding: 32rpx;
      margin-bottom: 16rpx;
      box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.03);

      .result-question-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 16rpx;

        .result-question-num {
          font-size: 26rpx;
          color: #717786;
        }

        .result-question-status {
          font-size: 26rpx;
          font-weight: 600;

          &.correct {
            color: #0058bc;
          }

          &:not(.correct) {
            color: #BA1A1A;
          }
        }
      }

      .result-question-text {
        font-size: 28rpx;
        color: #1a1c1f;
        margin-bottom: 20rpx;
        line-height: 1.5;
      }

      .result-answer-row {
        display: flex;
        align-items: center;
        gap: 12rpx;
        margin-bottom: 8rpx;

        .result-answer-label {
          font-size: 24rpx;
          color: #717786;
        }

        .result-answer-value {
          font-size: 26rpx;
          font-weight: 500;

          &.correct {
            color: #0058bc;
          }

          &.wrong {
            color: #BA1A1A;
          }
        }
      }

      .result-explanation {
        font-size: 24rpx;
        color: #64748B;
        line-height: 1.5;
        margin-top: 12rpx;
        padding-top: 12rpx;
        border-top: 1rpx solid #E5E7EB;
      }
    }
  }

  .result-actions {
    display: flex;
    gap: 16rpx;

    .result-btn {
      flex: 1;
      padding: 28rpx;
      border-radius: 9999px;
      font-size: 30rpx;
      font-weight: 600;
      border: none;
      box-sizing: border-box;

      &.retry {
        background: #F3F3F8;
        color: #717786;
      }

      &.continue {
        background: #0058bc;
        color: #fff;
      }

      &::after {
        border: none;
      }
    }
  }
}
</style>
