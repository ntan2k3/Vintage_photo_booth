/**
 * Chuyển chuỗi ngày hiển thị dạng "DD / MM / YYYY" sang định dạng chuẩn ISO "YYYY-MM-DD" cho thẻ input datepicker.
 * @param displayDate Chuỗi ngày tháng hiển thị trên khung ảnh
 * @returns Chuỗi ngày ISO "YYYY-MM-DD" hoặc chuỗi rỗng nếu không hợp lệ
 * Created by: ntan - 06/12/2026
 */
export function displayDateToIso(displayDate: string): string {
  const trimmed = displayDate.trim();
  if (!trimmed) return "";

  const isoMatch = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) return trimmed;

  const dmyMatch = trimmed.match(/^(\d{1,2})\s*[/\-]\s*(\d{1,2})\s*[/\-]\s*(\d{4})$/);
  if (!dmyMatch) return "";

  const day = dmyMatch[1].padStart(2, "0");
  const month = dmyMatch[2].padStart(2, "0");
  const year = dmyMatch[3];
  return `${year}-${month}-${day}`;
}

/**
 * Chuyển chuỗi ngày chuẩn ISO "YYYY-MM-DD" từ datepicker sang định dạng hiển thị "DD / MM / YYYY" trên khung ảnh.
 * @param isoDate Chuỗi ngày ISO từ thẻ input type="date"
 * @returns Chuỗi ngày dạng "DD / MM / YYYY" hoặc chuỗi rỗng nếu người dùng xóa ngày
 * Created by: ntan - 06/12/2026
 */
export function isoToDisplayDate(isoDate: string): string {
  const trimmed = isoDate.trim();
  if (!trimmed) return "";

  const parts = trimmed.split("-");
  if (parts.length !== 3) return trimmed;

  const [year, month, day] = parts;
  return `${day.padStart(2, "0")} / ${month.padStart(2, "0")} / ${year}`;
}

/**
 * Mở bảng chọn ngày của trình duyệt khi người dùng chạm hoặc nhấp vào ô chọn ngày nếu trình duyệt hỗ trợ showPicker.
 * @param input Phần tử HTMLInputElement có type="date"
 * Created by: ntan - 06/12/2026
 */
export function openNativeDatePicker(input: HTMLInputElement): void {
  try {
    const pickerInput = input as HTMLInputElement & { showPicker?: () => void };
    pickerInput.showPicker?.();
  } catch {
    // Một số trình duyệt di động tự mở lịch khi chạm mà không cần showPicker
  }
}
