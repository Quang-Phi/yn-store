"use server"

export async function submitAccount(
  previous: { message: string },
  formData: FormData,
) {
  void previous
  void formData
  return {
    message: "Form chưa gửi mật khẩu đi đâu. Đăng nhập sẽ nối Medusa ở bước backend.",
  }
}
