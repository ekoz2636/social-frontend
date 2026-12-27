// functions that the linter must reject, see "lint:probe" in package.json
export function complexity11(value: number): number {
  if (value === 1) {
    return 10;
  }
  if (value === 2) {
    return 20;
  }
  if (value === 3) {
    return 30;
  }
  if (value === 4) {
    return 40;
  }
  if (value === 5) {
    return 50;
  }
  if (value === 6) {
    return 60;
  }
  if (value === 7) {
    return 70;
  }
  if (value === 8) {
    return 80;
  }
  if (value === 9) {
    return 90;
  }
  if (value === 10) {
    return 100;
  }
  return 0;
}

export function depth6(value: number): number {
  if (value > 0) {
    if (value > 1) {
      if (value > 2) {
        if (value > 3) {
          if (value > 4) {
            if (value > 5) {
              return value;
            }
          }
        }
      }
    }
  }
  return 0;
}
