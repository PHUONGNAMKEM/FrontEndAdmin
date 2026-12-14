// Tiện ích dùng chung cho các store (zustand) khi tạo / sửa bản ghi.
//
// Backend trả về nhiều dạng khác nhau cho API tạo/sửa, ví dụ:
//   { statusCode, data: { result: { id, ... } } }                        (Phòng ban, Chức vụ...)
//   { statusCode, data: { result: { employee: { id, ... }, account } } }  (Nhân viên)
//   { statusCode, data: [ { id, ... } ] }
// Interceptor axios lại trả `body` hoặc cả `AxiosResponse` tuỳ trường hợp.
// Trước đây store dùng `res.data.data || res.data` nên lấy nhầm object bọc ngoài
// -> bảng hiện thêm 1 dòng trống. Hàm dưới đây tìm đúng bản ghi có `id`.

type WithId = { id?: string | number };

const isObj = (v: unknown): v is Record<string, any> => !!v && typeof v === "object";

/** Lấy bản ghi (object có `id`) từ response API. Trả về null nếu không tìm thấy. */
export function extractEntity<T extends WithId = any>(res: unknown): T | null {
    let d: any = res;
    for (let i = 0; i < 6 && isObj(d); i++) {
        if (Array.isArray(d)) {
            d = d[0];
            continue;
        }
        if (d.id !== undefined && d.id !== null && d.result === undefined) return d as T;
        if (d.result !== undefined) { d = d.result; continue; }
        if (d.data !== undefined) { d = d.data; continue; }
        // { employee: {...}, account: {...} } -> lấy object con đầu tiên có id
        const child = Object.values(d).find((v) => isObj(v) && !Array.isArray(v) && (v as any).id !== undefined);
        if (child) return child as T;
        return null;
    }
    return null;
}

/** Thêm mới (lên đầu danh sách) hoặc cập nhật bản ghi theo `id`, tránh bị trùng dòng. */
export function upsertById<T extends WithId>(list: T[], item: T | null | undefined, prepend = true): T[] {
    if (!item || item.id === undefined || item.id === null) return list;
    const index = list.findIndex((x) => x.id === item.id);
    if (index >= 0) {
        const copy = list.slice();
        copy[index] = { ...list[index], ...item };
        return copy;
    }
    return prepend ? [item, ...list] : [...list, item];
}
