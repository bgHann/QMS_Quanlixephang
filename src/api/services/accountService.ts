import axios from 'axios';
import type { PageResult } from '../../types/common';
import type {
  Account,
  AccountCreateBody,
  AccountUpdateBody,
  AccountListParams,
  AccountQuery,
} from '../../types/account';
import { ACCOUNT_STATUS } from '../../constants/enums';
import type { AccountStatus } from '../../constants/enums';
import { getErrorMessage } from '../../utils/error';

// Gọi API, nếu lỗi thì ném lại đúng câu báo lỗi của BE
async function request<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

// Kiểu dữ liệu BE trả về (UserItemDto)
interface UserDto {
  userId: number;
  fullName: string;
  username: string;
  email: string | null;
  phone: string | null;
  roleId: number;
  roleName: string;
  status: string;
  isActive: boolean;
}

const toAccount = (u: UserDto): Account => ({
  accountId: String(u.userId),
  username: u.username,
  fullName: u.fullName,
  phone: u.phone ?? '',
  email: u.email ?? '',
  roleId: String(u.roleId),
  roleName: u.roleName,
  status: (u.status?.toUpperCase() === 'ACTIVE'
    ? ACCOUNT_STATUS.ACTIVE
    : ACCOUNT_STATUS.SUSPENDED) as AccountStatus,
});

const fetchUsers = async (params: Record<string, unknown>): Promise<PageResult<Account>> => {
  const res = await axios.get<PageResult<UserDto>>('/api/v1/users', { params });
  return { ...res.data, items: res.data.items.map(toAccount) };
};

// Lấy UnitId từ token đăng nhập (API register cần unitId)
const getUnitIdFromToken = (): number => {
  try {
    const token = localStorage.getItem('accessToken') ?? '';
    const payload = JSON.parse(atob(token.split('.')[1]));
    return Number(payload?.UnitId) || 1;
  } catch {
    return 1;
  }
};

// Form có thể gửi một hoặc nhiều quầy; BE chỉ lưu một quầy cho mỗi tài khoản
// (cột Users.CounterId) nên lấy quầy đầu tiên.
type CreateBodyWithCounter = AccountCreateBody & {
  counterIds?: Array<string | number>;
  counterId?: string | number;
};

const pickCounterId = (body: CreateBodyWithCounter): number | undefined => {
  const raw = body.counterIds?.[0] ?? body.counterId;
  const id = Number(raw);
  return Number.isFinite(id) && id > 0 ? id : undefined;
};

export const accountService = {
  // Danh sách tất cả tài khoản (màn Quản lý tài khoản)
  async getList(query: AccountQuery = {}): Promise<PageResult<Account>> {
    return request(() => fetchUsers({ ...query }));
  },

  // Danh sách tài khoản của một vai trò (màn Chi tiết vai trò)
  async getListByRole(query: AccountListParams): Promise<PageResult<Account>> {
    return request(() => fetchUsers({ ...query }));
  },

  // Tạo tài khoản qua POST /api/Auth/register (có nhận counterId và unitId).
  // Lưu ý: API này không nhận status nên trạng thái do BE tự đặt.
  async create(body: AccountCreateBody): Promise<void> {
    return request(async () => {
      const counterId = pickCounterId(body as CreateBodyWithCounter);
      await axios.post('/api/Auth/register', {
        name: body.fullName,
        email: body.email,
        numberPhone: body.phone,
        userName: body.username,
        password: body.password,
        rePassword: body.password,
        roleId: Number(body.roleId),
        unitId: getUnitIdFromToken(),
        ...(counterId ? { counterId } : {}),
      });
    });
  },

  async update(accountId: string, body: AccountUpdateBody): Promise<void> {
    return request(async () => {
      await axios.put(`/api/v1/users/${accountId}`, {
        fullName: body.fullName,
        username: body.username,
        email: body.email,
        phone: body.phone,
        roleId: Number(body.roleId),
        status: body.status,
      });
    });
  },

  // Xóa nhiều tài khoản: BE nhận mảng id ở body
  async remove(accountIds: string[]): Promise<void> {
    return request(async () => {
      await axios.delete('/api/v1/users', { data: accountIds.map(Number) });
    });
  },
  // Đổi mật khẩu cho một tài khoản
  async changePassword(accountId: string, newPassword: string): Promise<void> {
    return request(async () => {
      await axios.put(`/api/v1/users/${accountId}/password`, {
        newPassword,
        confirmPassword: newPassword,
      });
    });
  },
};