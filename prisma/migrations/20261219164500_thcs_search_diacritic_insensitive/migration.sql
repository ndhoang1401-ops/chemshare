-- Hàm IMMUTABLE thuần SQL bỏ dấu tiếng Việt (không phụ thuộc quyền cài
-- extension unaccent — tương thích tốt với Neon và PostgreSQL local).
CREATE OR REPLACE FUNCTION public.fold_vn(input_text text)
RETURNS text
LANGUAGE sql
IMMUTABLE
PARALLEL SAFE
AS $$
  SELECT lower(
    translate(
      coalesce(input_text, ''),
      'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđÀÁẠẢÃÂẦẤẬẨẪĂẰẮẶẲẴÈÉẸẺẼÊỀẾỆỂỄÌÍỊỈĨÒÓỌỎÕÔỒỐỘỔỖƠỜỚỢỞỠÙÚỤỦŨƯỪỨỰỬỮỲÝỴỶỸĐ',
      'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyydaaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd'
    )
  );
$$;

-- Giữ nguyên search_vector có dấu hiện có để ưu tiên xếp hạng khớp chính xác.
-- Truy vấn không dấu vẫn hoạt động nếu không có expression index.
