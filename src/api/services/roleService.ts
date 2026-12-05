import axios from 'axios';
import type { ListParams, PageResult } from '../../types/common';
import type { PermissionGroup, Role, RoleForm } from '../../types/role';
import { getErrorMessage } from '../../utils/error';

// Gọi API, nếu lỗi thì ném lại đúng câu báo lỗi của BE để giao diện hiện được
async function request<T>(fn: () => Promise<T>): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    throw new Error(getErrorMessage(error));
  }
}

export const roleService = {
  async getList({ page = 1, pageSize = 10, keyword = '' }: ListParams = {}): Promise<PageResult<Role>> {
    return request(async () => {
      const res = await axios.get<PageResult<Role>>('/api/v1/roles', {
        params: { page, pageSize, keyword },
      });
      return res.data;
    });
  },

  async getById(id: string): Promise<Role> {
    return request(async () => {
      const res = await axios.get<Role>(`/api/v1/roles/${id}`);
      return res.data;
    });
  },

  // BE nhận một mảng id chuỗi ở body
  async remove(ids: string[]): Promise<void> {
    return request(async () => {
      await axios.delete('/api/v1/roles', { data: ids });
    });
  },

  async getPermissionGroups(): Promise<PermissionGroup[]> {
    return request(async () => {
      const res = await axios.get<PermissionGroup[]>('/api/v1/roles/permissions');
      return res.data;
    });
  },

  async create(body: RoleForm): Promise<Role> {
    return request(async () => {
      const res = await axios.post<Role>('/api/v1/roles', body);
      return res.data;
    });
  },

  async update(id: string, body: RoleForm): Promise<Role> {
    return request(async () => {
      const res = await axios.put<Role>(`/api/v1/roles/${id}`, body);
      return res.data;
    });
  },
};