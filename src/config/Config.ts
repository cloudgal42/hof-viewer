export const CONFIG = {
  appVersion: "v1.5.2",
  defaultTranslationSettings: {
    displayCityNames: "both",
    translateCityType: "transliterate",
    translateCreatorType: "transliterate",
  },
  chartFontFamily:
    'system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue",' +
    ' "Noto Sans", "Liberation Sans", Arial, sans-serif, "Apple Color Emoji", ' +
    '"Segoe UI Emoji", "Segoe UI Symbol", "Noto Color Emoji"',
  trendsChartOptions: (
    chartName: string,
    fontColor: string,
    gridColor: { color?: string },
		xBounds?: {min: number, max: number}
  ) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: "top" as const,
        labels: {
          color: fontColor,
        },
      },
      title: {
        display: true,
        text: chartName,
        color: fontColor,
      },
      // zoom: {
      //   // zoom: {
      //   //   limits: {
      //   //     y: { min: "original", max: "original" },
      //   //   },
      //   //   mode: "x" as const,
      //   // },
      //   // pan: {
      //   //   mode: "x" as const,
      //   // },
      // },
    },
    scales: {
      x: {
				min: xBounds?.min,
				max: xBounds?.max,
        ticks: { color: fontColor },
        grid: { ...gridColor },
      },
      y: {
        ticks: { color: fontColor },
        grid: { ...gridColor },
      },
    },
  }),
} as const;

