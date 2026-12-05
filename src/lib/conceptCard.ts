import { ConceptCardData } from "@/types/tutor";

export const CONCEPT_CARD: ConceptCardData = {
  topic: "Binary Search on an ascending sorted array (0-based indexing)",
  algorithm: `Initialize low = 0, high = length - 1. While low <= high, compute mid = Math.floor((low + high) / 2). If arr[mid] === target, found. If arr[mid] < target, low = mid + 1. If arr[mid] > target, high = mid - 1. If low > high, target is not present. Time complexity O(log n), iterative auxiliary space O(1), distinct elements.`,
  practiceProblem: {
    array: [3, 8, 12, 17, 23, 31, 38, 42, 56],
    target: 31,
    requirements: [
      "(1) initial low and high",
      "(2) mid index and array[mid] in every iteration",
      "(3) how low or high updates after each comparison",
      "(4) final index found",
      "(5) total middle elements inspected"
    ]
  },
  referenceTrace: [
    {
      iteration: 1,
      low: 0,
      high: 8,
      mid: 4,
      arrayMid: 23,
      comparison: "31 is greater than 23",
      update: "set low = 5"
    },
    {
      iteration: 2,
      low: 5,
      high: 8,
      mid: 6,
      arrayMid: 38,
      comparison: "31 is smaller than 38",
      update: "set high = 5"
    },
    {
      iteration: 3,
      low: 5,
      high: 5,
      mid: 5,
      arrayMid: 31,
      comparison: "Target matches array[5] = 31",
      update: "Target found at index 5"
    }
  ],
  finalResult: {
    foundIndex: 5,
    middleElementsInspected: 3,
    searchSuccessful: true
  }
};
