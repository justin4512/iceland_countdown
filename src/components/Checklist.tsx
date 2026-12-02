import { useState } from 'react';
import { CHECKLIST } from '../data/checklist';
import { useLocalState } from '../lib/hooks';
import type { ChecklistGroup, ChecklistItem } from '../types';
import s from '../styles/ui.module.css';
import { Card, Ring } from './Card';
import { Icon } from './Icon';

const GROUP_LABEL: Record<ChecklistGroup, string> = {
  docs: '證件與預約',
  money: '金錢與保險',
  car: '租車與行車',
  wear: '穿著',
  warm: '避寒裝備',
  tech: '電子產品',
  health: '藥品保養',
  misc: '其他',
};

type View = 'all' | 'buy';

export function Checklist({ daysLeft, tripStarted }: { daysLeft: number; tripStarted: boolean }) {
  const [done, setDone] = useLocalState<Record<string, boolean>>('checklist:v1', {});
  const [view, setView] = useState<View>('all');
  const total = CHECKLIST.length;
  const count = CHECKLIST.filter((i) => done[i.id]).length;
  const overdue = CHECKLIST.filter((i) => !done[i.id] && !tripStarted && daysLeft <= i.dueDaysBefore);

  const shown = CHECKLIST.filter((i) => view === 'all' || i.buy).sort((a, b) => b.dueDaysBefore - a.dueDaysBefore);
  const pending = shown.filter((i) => !done[i.id]);
  const completed = shown.filter((i) => done[i.id]);

  const groups = (Object.keys(GROUP_LABEL) as ChecklistGroup[])
    .map((g) => ({ g, list: pending.filter((i) => i.group === g) }))
    .filter((x) => x.list.length);

  const toggle = (id: string) => setDone((d) => ({ ...d, [id]: !d[id] }));

  const row = (i: ChecklistItem) => {
    const isDone = !!done[i.id];
    const late = !isDone && !tripStarted && daysLeft <= i.dueDaysBefore;
    return (
      <li key={i.id} className={`${s.checkItem} ${isDone ? s.isDone : ''} ${late ? s.isLate : ''}`}>
        <button className={s.checkBox} role="checkbox" aria-checked={isDone} aria-label={i.title} onClick={() => toggle(i.id)}>
          {isDone && <Icon name="check" size={14} />}
        </button>
        <div className={s.checkText}>
          <span>
            {i.title}
            {i.buy && <em className={s.buyTag}>要買</em>}
          </span>
          {i.note && <small>{i.note}</small>}
        </div>
        <span className={s.due} title={isDone ? '已完成' : '建議完成時間'}>
          {isDone ? '完成' : `${late ? '⚠ ' : ''}T-${i.dueDaysBefore}`}
        </span>
      </li>
    );
  };

  return (
    <Card kicker="PREFLIGHT CHECK" title="行前準備清單" className={s.checklist} still>
      <div className={s.checkTop}>
        <Ring value={count / total} size={112} stroke={10} label={`${count}/${total}`} sub="已完成" still />
        <div className={s.checkStats}>
          <p>
            <b className={overdue.length ? s.warnText : ''}>{overdue.length}</b> 項已到建議期限
          </p>
          <p>
            <b>{CHECKLIST.filter((i) => i.buy && !done[i.id]).length}</b> 樣東西還沒買
          </p>
          <div className={s.seg} role="tablist" aria-label="清單篩選">
            {(
              [
                ['all', '全部'],
                ['buy', '採購'],
              ] as const
            ).map(([k, label]) => (
              <button key={k} role="tab" aria-selected={view === k} className={view === k ? s.segOn : ''} onClick={() => setView(k)}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>
      <div className={s.checkScroll}>
        <div className={s.checkGrid}>
          {groups.map(({ g, list }) => (
            <div key={g} className={s.checkGroup}>
              <h3>{GROUP_LABEL[g]}</h3>
              <ul>{list.map(row)}</ul>
            </div>
          ))}
        </div>
        {!pending.length && <p className={s.empty}>全部完成！你現在唯一要準備的是行李箱的空間。</p>}
        {completed.length > 0 && (
          <div className={s.doneSection}>
            <h3>
              <Icon name="check" size={14} /> 已完成（{completed.length}）
            </h3>
            <ul className={s.checkGrid}>{completed.map(row)}</ul>
          </div>
        )}
      </div>
    </Card>
  );
}
