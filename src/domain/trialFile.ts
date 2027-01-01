const pad = (n: number) => String(n).padStart(2, '0');

export function trialFile(now: Date): { name: string; text: string } {
  const date = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const time = `${pad(now.getHours())}${pad(now.getMinutes())}${pad(now.getSeconds())}`;
  return {
    name: `goserve-trial-${date}-${time}.txt`,
    text: 'This is a test file from GoServe Reports. It is safe to delete.\n',
  };
}
