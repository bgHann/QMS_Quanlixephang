import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { Button, Form, Input, Spin, message } from "antd";

import { useNavigate, useParams } from "react-router-dom";
import { roleService } from "../../../api/services/roleService";
import { ROUTES, buildRoleDetailPath } from "../../../constants/routes";
import type { PermissionGroup, RoleForm } from "../../../types/role";
import PermissionSelector from "../../../components/roles/PermissionSelector";
import SuccessDialog from "../../../components/common/SuccessDialog";

import styles from "./RoleFormPage.module.css";

// Đặt dấu * đỏ SAU nhãn như Figma
const renderRequiredMark = (
  label: ReactNode,
  { required }: { required: boolean },
) => (
  <>
    {label}
    {required && <span className={styles.asterisk}> *</span>}
  </>
);

export default function RoleFormPage() {
  const { roleId } = useParams<{ roleId: string }>();
  const isEdit = !!roleId;
  const navigate = useNavigate();
  const [form] = Form.useForm<RoleForm>();
  const [groups, setGroups] = useState<PermissionGroup[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [loadingRole, setLoadingRole] = useState(isEdit);
  const [successOpen, setSuccessOpen] = useState(false);

  useEffect(() => {
    roleService.getPermissionGroups().then(setGroups);
  }, []);

  // Chế độ sửa: tải vai trò đổ vào form
  useEffect(() => {
    if (!roleId) return;
    roleService
      .getById(roleId)
      .then((role) => {
        form.setFieldsValue({
          roleName: role.roleName,
          description: role.description,
          permissions: role.permissions,
        });
      })
      .catch((error) => {
        message.error(
          error instanceof Error ? error.message : "Không tải được vai trò",
        );
        navigate(ROUTES.ROLES, { replace: true });
      })
      .finally(() => setLoadingRole(false));
  }, [roleId, form, navigate]);

  const onFinish = async (values: RoleForm) => {
    setSubmitting(true);
    const payload = {
      roleName: values.roleName.trim(),
      description: values.description ?? "",
      permissions: values.permissions ?? [],
    };
    try {

      if (roleId) {
        await roleService.update(roleId, payload);
      } else {
        await roleService.create(payload);
      }
      setSuccessOpen(true);
    } catch (error) {
      message.error(
        error instanceof Error
          ? error.message
          : isEdit
            ? "Cập nhật vai trò thất bại"
            : "Thêm vai trò thất bại",

      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleSuccessClose = () => {
    setSuccessOpen(false);
    navigate(roleId ? buildRoleDetailPath(roleId) : ROUTES.ROLES);
  };

  return (
    <>
      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        initialValues={{ permissions: [] }}
        requiredMark={renderRequiredMark}
        className={styles.form}
      >
        <div className={styles.columns}>
          {/* Cột trái */}
          <div className={styles.leftColumn}>
            <div className={styles.sectionTitle}>1. Thông tin vai trò</div>


            <Form.Item
              label="Tên vai trò"
              name="roleName"
              rules={[
                {
                  required: true,
                  whitespace: true,
                  message: "Vui lòng nhập tên vai trò",
                },
              ]}
            >
              <Input placeholder="Nhập tên vai trò" />
            </Form.Item>

            <Form.Item label="Mô tả" name="description">
              <Input.TextArea
                placeholder="Nhập mô tả"
                rows={8}
                className={styles.textArea}
              />
            </Form.Item>

            <div className={styles.note}>
              <span className={styles.asterisk}>* </span>Là trường thông tin bắt
              buộc
            </div>
          </div>

          {/* Cột phải */}
          <div className={styles.rightColumn}>
            <div className={styles.sectionTitle}>2. Phân quyền chức năng</div>
            <div className={styles.permissionList}>
              {groups.length > 0 ? (
                <Form.Item name="permissions" noStyle>
                  <PermissionSelector groups={groups} />
                </Form.Item>
              ) : (
                <Spin />
              )}
            </div>
          </div>
        </div>

        {/* Nút cố định ở đáy */}
        <div className={styles.footer}>
          <Button
            className={styles.cancelButton}
            onClick={() =>
              navigate(roleId ? buildRoleDetailPath(roleId) : ROUTES.ROLES)
            }
          >
            Hủy bỏ
          </Button>
          <Button
            type="primary"
            htmlType="submit"
            loading={submitting}
            disabled={loadingRole}
            className={styles.submitButton}
          >
            Xác nhận
          </Button>

        </div>
      </Form>


      <SuccessDialog
        open={successOpen}
        content={isEdit ? "Cập nhật vai trò thành công" : "Thêm vai trò thành công"}
        onClose={handleSuccessClose}
      />
    </>

  );
}
