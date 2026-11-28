import { Button, Modal } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import styles from './SuccessDialog.module.css';

interface SuccessDialogProps {
    open: boolean;
    title?: string;
    content?: string;
    onClose: () => void;
}

export default function SuccessDialog({
    open,
    title = 'Thành công',
    content = 'Thao tác đã được thực hiện thành công.',
    onClose,
}: SuccessDialogProps) {
    return (
        <Modal
            open={open}
            width={400}
            centered
            maskClosable={false}
            closable={false}
            footer={null}
            onCancel={onClose}
        >
            <div className={styles.body}>
                <CheckCircleFilled className={styles.icon} />
                <div className={styles.title}>{title}</div>
                <div className={styles.content}>{content}</div>
            </div>

            <div className={styles.footer}>
                <Button type="primary" className={styles.okButton} onClick={onClose}>
                    Đóng
                </Button>
            </div>
        </Modal>
    );
}