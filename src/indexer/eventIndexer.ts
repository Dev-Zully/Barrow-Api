type Checkpoint = {
  ledgerSequence: number;
  cursor: string | null;
  updatedAt: Date;
};

let checkpoint: Checkpoint = {
  ledgerSequence: 0,
  cursor: null,
  updatedAt: new Date(),
};

export function getEventIndexerStatus() {
  return checkpoint;
}

export function startEventIndexer() {
  return setInterval(() => {
    checkpoint = {
      ...checkpoint,
      updatedAt: new Date(),
    };
  }, Number(process.env.EVENT_POLLING_INTERVAL_MS || 5_000));
}
