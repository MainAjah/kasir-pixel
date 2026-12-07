import { Form, Head, usePage } from '@inertiajs/react';
import ProfileController from '@/actions/App/Http/Controllers/Settings/ProfileController';
import HdButton from '@/components/hd2d/button';
import { HdFormErrors } from '@/components/hd2d/halaman/form';
import HdInput from '@/components/hd2d/input';
import HdPanel from '@/components/hd2d/panel';
import { hdSettingsLayout } from '@/layouts/hd2d/settings-layout';
import { edit } from '@/routes/profile';
import type { Auth } from '@/types';

type PageProps = {
    auth: Auth;
};

/** Pengaturan profil (Tahap B6: HD-2D). Simpan lewat `PATCH settings/profile`. */
export default function Profile() {
    const { auth } = usePage<PageProps>().props;

    return (
        <>
            <Head title="Pengaturan profil" />

            <HdPanel
                title="Profil"
                description="Ubah nama dan alamat email Anda."
            >
                <Form
                    {...ProfileController.update.form()}
                    options={{
                        preserveScroll: true,
                    }}
                    className="hd-formulir"
                >
                    {({ processing, errors }) => (
                        <>
                            <HdInput
                                id="name"
                                name="name"
                                label="Nama"
                                defaultValue={auth.user.name}
                                required
                                autoComplete="name"
                                placeholder="Nama lengkap"
                                error={errors.name}
                            />

                            <HdInput
                                id="email"
                                name="email"
                                type="email"
                                label="Alamat email"
                                defaultValue={auth.user.email}
                                required
                                autoComplete="username"
                                placeholder="Alamat email"
                                error={errors.email}
                            />

                            <HdFormErrors errors={errors} />

                            <div className="hd-formulir__kaki">
                                <HdButton
                                    submit
                                    disabled={processing}
                                    data-test="update-profile-button"
                                >
                                    Simpan
                                </HdButton>
                            </div>
                        </>
                    )}
                </Form>
            </HdPanel>
        </>
    );
}

Profile.layout = hdSettingsLayout('Profil', edit());
