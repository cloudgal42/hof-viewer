export function toTrendsData(
  buckets: string[],
  values: number[],
) {
  return buckets.map((bucket, i) => {
    const startEpoch = new Date(`${bucket} 00:00:00`).getTime();
    const endEpoch = buckets[i + 1]
      ? new Date(`${buckets[i + 1]} 00:00:00`).getTime() - 1
      : new Date().getTime();

    return {
      startEpoch,
      endEpoch,
      count: values[i],
    };
  });
}
