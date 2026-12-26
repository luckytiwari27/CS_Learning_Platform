export const code: Record<string, string> = {
  "bubble-sort": `def bubble_sort(a):
    for end in range(len(a) - 1, 0, -1):
        swapped = False
        for i in range(end):
            if a[i] > a[i + 1]:
                a[i], a[i + 1] = a[i + 1], a[i]
                swapped = True
        if not swapped:
            break
    return a`,
  "selection-sort": `def selection_sort(a):
    for start in range(len(a) - 1):
        low = min(range(start, len(a)), key=a.__getitem__)
        a[start], a[low] = a[low], a[start]
    return a`,
  "insertion-sort": `def insertion_sort(a):
    for i in range(1, len(a)):
        j = i
        while j > 0 and a[j - 1] > a[j]:
            a[j - 1], a[j] = a[j], a[j - 1]
            j -= 1
    return a`,
};