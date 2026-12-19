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

-- Chỉ mục GIN phụ trợ cho truy vấn tiếng Việt không dấu.
-- Giữ nguyên search_vector có dấu hiện có để ưu tiên xếp hạng khớp chính xác.
CREATE INDEX IF NOT EXISTS "documents_search_folded_gin_idx"
ON "documents"
USING GIN (
  to_tsvector(
    'simple',
    public.fold_vn(title) || ' ' ||
    public.fold_vn(coalesce(description, '')) || ' ' ||
    public.fold_vn(coalesce(author, '')) || ' ' ||
    public.fold_vn(array_to_string(keywords, ' '))
  )
);
