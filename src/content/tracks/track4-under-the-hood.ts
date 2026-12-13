import { Track } from '../../types/lesson';
import { ASSETS } from '../copy';

export const track4UnderTheHood: Track = {
  id: 'track-4-under-the-hood',
  number: 4,
  title: 'Under the Hood',
  description:
    'Peel back the abstraction to see memory, references, and how machines execute instructions like C.',
  accent: 'ink',
  illustration: ASSETS.track4Memory,
  lessons: [
    {
      id: 't4-l1-copy-vs-ref',
      trackId: 'track-4-under-the-hood',
      title: 'Copy vs. Reference',
      subtitle: 'Why changing B sometimes silently mutates A in memory.',
      durationMin: 5,
      illustration: ASSETS.track4Memory,
      cards: [
        {
          id: 't4-l1-c1',
          type: 'memory',
          tag: 'Memory',
          difficulty: 'warmup',
          skillId: 'mem-references',
          headline: 'Two labels can point to the exact same memory slot.',
          body: 'When you write list_b = list_a in Python (or copy a pointer in C), the machine does not clone the data — both names point to address 0x05. Predict what list_a[0] becomes after list_b[0] = 99.',
          mode: 'compare_copy_ref',
          code: 'list_a = [1, 2]\nlist_b = list_a\nlist_b[0] = 99\nprint(list_a[0])',
          initialSlots: [
            { address: '0x01', value: '—', highlight: 'none' },
            { address: '0x02', value: '-> 0x05', label: 'list_a', pointsTo: '0x05', highlight: 'amber' },
            { address: '0x03', value: '-> 0x05', label: 'list_b', pointsTo: '0x05', highlight: 'cobalt' },
            { address: '0x04', value: '—', highlight: 'none' },
            { address: '0x05', value: '[1, 2]', highlight: 'emerald' },
            { address: '0x06', value: '—', highlight: 'none' },
          ],
          mutatedSlots: [
            { address: '0x01', value: '—', highlight: 'none' },
            { address: '0x02', value: '-> 0x05', label: 'list_a', pointsTo: '0x05', highlight: 'amber' },
            { address: '0x03', value: '-> 0x05', label: 'list_b', pointsTo: '0x05', highlight: 'cobalt' },
            { address: '0x04', value: '—', highlight: 'none' },
            { address: '0x05', value: '[99, 2]', highlight: 'cobalt' },
            { address: '0x06', value: '—', highlight: 'none' },
          ],
          choices: ['99', '1', 'Error'],
          correctIndex: 0,
          correctFeedback:
            'Exact match. Because both labels point to 0x05, mutating through list_b changes the shared memory cell.',
          takeaway: 'References copy the address, not the data living at that address.',
        },
        {
          id: 't4-l1-c2',
          type: 'memory',
          tag: 'Challenge',
          difficulty: 'challenge',
          skillId: 'mem-pointers',
          headline: 'Follow a real C pointer in memory.',
          body: 'In C, &x grabs the memory address of x, and *p writes directly into the slot p points to. What is the final value of x?',
          mode: 'trace_pointer',
          code: 'int x = 42;\nint *p = &x;\n*p = 100;',
          initialSlots: [
            { address: '0x01', value: '—', highlight: 'none' },
            { address: '0x02', value: '42', label: 'x', highlight: 'emerald' },
            { address: '0x03', value: '—', highlight: 'none' },
            { address: '0x04', value: '0x02', label: 'p', pointsTo: '0x02', highlight: 'cobalt' },
            { address: '0x05', value: '—', highlight: 'none' },
            { address: '0x06', value: '—', highlight: 'none' },
          ],
          mutatedSlots: [
            { address: '0x01', value: '—', highlight: 'none' },
            { address: '0x02', value: '100', label: 'x', highlight: 'cobalt' },
            { address: '0x03', value: '—', highlight: 'none' },
            { address: '0x04', value: '0x02', label: 'p', pointsTo: '0x02', highlight: 'amber' },
            { address: '0x05', value: '—', highlight: 'none' },
            { address: '0x06', value: '—', highlight: 'none' },
          ],
          choices: ['42', '100', '0x02'],
          correctIndex: 1,
          correctFeedback:
            'Clean trace. *p follows the arrow from 0x04 to 0x02 and overwrites 42 with 100 directly in RAM.',
          takeaway: 'A pointer is just a variable whose value is another memory address.',
        },
      ],
    },
  ],
};
