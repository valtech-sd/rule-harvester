import { expect } from 'chai';
import TaskScheduler from '../../src/core/inputs/helpers/task-scheduler';

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('TaskScheduler stop', function () {
  this.timeout(10000);

  it('resolves when no task has fired yet and clears every timer', async () => {
    let runs = 0;
    const scheduler = new TaskScheduler({
      schedulerConfig: {
        timezoneConfig: 'utc',
        tasks: [
          { name: 'hourly', intervalText: 'every 1 hour' },
          { name: 'every-second', intervalText: 'every 1 second' },
        ],
      },
      scheduledFn: async () => {
        runs++;
      },
    });
    scheduler.start();

    await scheduler.stop();

    for (const task of (scheduler as any).taskList) {
      expect(task.handle).to.equal(null);
    }
    // The every-second task must not fire after stop()
    await sleep(1500);
    expect(runs).to.equal(0);
  });

  it('waits for a running task to finish', async () => {
    let started = 0;
    let finished = 0;
    const scheduler = new TaskScheduler({
      schedulerConfig: {
        timezoneConfig: 'utc',
        tasks: [{ name: 'slow', intervalText: 'every 1 second' }],
      },
      scheduledFn: async () => {
        started++;
        await sleep(1000);
        finished++;
      },
    });
    scheduler.start();

    // Wait until the task is running
    while (started === 0) {
      await sleep(50);
    }
    await scheduler.stop();

    expect(finished).to.equal(started);
  });
});
