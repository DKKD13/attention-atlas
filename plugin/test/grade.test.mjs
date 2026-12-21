import test from 'node:test'
import assert from 'node:assert/strict'
import { gradeOf } from '../lib/data.js'

// one grade per card: card.priority first, then the agent's priority word, then the old alert level
test('gradeOf: priority only', () => {
  assert.deepEqual(gradeOf({ priority: { level: '高', why: '复测在即' } }), { level: '高', why: '复测在即', from: 'priority' })
  assert.deepEqual(gradeOf({ priority: { level: '低' } }, '高优先'), { level: '低', why: '', from: 'priority' })
})
test('gradeOf: alert only', () => {
  assert.deepEqual(gradeOf({ alert: { level: '立即提醒', why: '甲' } }), { level: '高', why: '甲', from: 'alert' })
  assert.equal(gradeOf({ alert: { level: '进周报' } }).level, '中')
  assert.equal(gradeOf({ alert: { level: '存档' } }).level, '低')
  assert.equal(gradeOf({ alert: { level: '放下' } }).level, '低')
  assert.equal(gradeOf({ alert: null, tiers: [{ status: '信号' }] }).level, '高')  // v3: a 信号 tier with no alert
  // the agent's own priority word beats the alert; 中高优先 reads as 中
  assert.deepEqual(gradeOf({ alert: { level: '存档', why: '乙' } }, '中高优先'), { level: '中', why: '乙', from: 'agent' })
})
test('gradeOf: both priority and alert', () => {
  assert.deepEqual(gradeOf({ priority: { level: '中', why: '新理由' }, alert: { level: '立即提醒', why: '旧理由' } }), { level: '中', why: '新理由', from: 'priority' })
  assert.deepEqual(gradeOf({ priority: { level: '高' }, alert: { level: '放下', why: '旧理由' } }), { level: '高', why: '旧理由', from: 'priority' })
  // a priority with no usable level falls through to the alert
  assert.deepEqual(gradeOf({ priority: { level: '紧急' }, alert: { level: '进周报' } }), { level: '中', why: '', from: 'alert' })
})
test('gradeOf: nothing written is 低', () => {
  assert.deepEqual(gradeOf(null), { level: '低', why: '', from: 'none' })
  assert.deepEqual(gradeOf({ alert: 'x' }), { level: '低', why: '', from: 'none' })
})
